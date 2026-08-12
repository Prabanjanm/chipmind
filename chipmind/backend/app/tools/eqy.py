import glob
import logging
import os
import shutil
from pathlib import Path

from app.tools.command_runner import run_command

logger = logging.getLogger("chipmind.eqy")


def _find_make() -> str | None:
    """
    eqy's Windows summary/run step shells out to `make` (via
    `strategies.mk`) - it is a hard runtime dependency of eqy itself,
    not something bundled in the OSS CAD Suite. Resolve it explicitly
    rather than assuming it is already on PATH: a `make` installed via
    a package manager (winget, etc.) only lands in *new* processes'
    inherited PATH after their parent shell restarts, which a
    long-running backend process won't do on its own.
    """

    found = shutil.which("make")

    if found:
        return found

    # Fall back to common winget-managed install locations so a
    # long-running dev server doesn't need restarting after `make` is
    # installed mid-session.
    candidates = glob.glob(
        os.path.expandvars(
            r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\*make*\**\make.exe"
        ),
        recursive=True,
    )

    return candidates[0] if candidates else None


def _find_bash() -> str | None:
    """
    GNU Make for Windows executes every recipe line (eqy's `run:` and
    `summary:` targets) by launching a shell - `bash.exe` if one is
    resolvable, otherwise it fails outright with a
    "CreateProcess(...) failed / The system cannot find the file
    specified" error rather than falling back to cmd.exe. Git for
    Windows ships a real bash (and grep, needed by eqy's summary
    script) under its `usr\\bin`, but a typical Git install only adds
    `Git\\cmd` to PATH, not `Git\\usr\\bin` - so bash is usually not
    already resolvable even though it's installed.
    """

    found = shutil.which("bash")

    if found:
        return found

    candidates = glob.glob(
        os.path.expandvars(
            r"%LOCALAPPDATA%\Programs\Git\usr\bin\bash.exe"
        ),
    ) or glob.glob(
        r"C:\Program Files\Git\usr\bin\bash.exe"
    ) or glob.glob(
        r"C:\Program Files (x86)\Git\usr\bin\bash.exe"
    )

    return candidates[0] if candidates else None


class EqyTool:

    def __init__(self, oss_cad_suite: str):

        self.root = Path(oss_cad_suite)

        self.eqy = (
            self.root
            / "bin"
            / "eqy.exe"
        )

        self.bin_dir = (
            self.root / "bin"
        )

        self.lib_dir = (
            self.root / "lib"
        )

    async def check_equivalence(
        self,
        gold_file: str,
        gate_file: str,
        top_module: str,
        cwd: str,
        job_name: str = "equivalence",
    ):

        gold = Path(gold_file)
        gate = Path(gate_file)

        if not self.eqy.exists():
            raise FileNotFoundError(
                f"eqy not found: {self.eqy}"
            )

        if not gold.exists():
            raise FileNotFoundError(
                f"Baseline (gold) RTL file not found: {gold}"
            )

        if not gate.exists():
            raise FileNotFoundError(
                f"Candidate (gate) RTL file not found: {gate}"
            )

        # -----------------------------------------
        # Windows / OSS CAD Suite environment
        # -----------------------------------------

        env = os.environ.copy()

        env["YOSYSHQ_ROOT"] = str(
            self.root
        )

        env["PATH"] = (
            str(self.bin_dir)
            + os.pathsep
            + str(self.lib_dir)
            + os.pathsep
            + env.get("PATH", "")
        )

        # eqy's `run` step shells out to `make` - not bundled with the
        # OSS CAD Suite, so make sure it is actually reachable before
        # eqy fails with an opaque "make: not recognized" 20s in.
        make_path = _find_make()

        if make_path:
            logger.info("[EQY] make: %s", make_path)
            make_dir = str(Path(make_path).parent)
            if make_dir not in env["PATH"].split(os.pathsep):
                env["PATH"] = make_dir + os.pathsep + env["PATH"]
        else:
            logger.warning(
                "[EQY] make not found on PATH or in known install "
                "locations - eqy's proof step will fail with "
                "\"'make' is not recognized\". Install GNU Make for "
                "Windows (e.g. `winget install ezwinports.make`) and "
                "restart the backend."
            )

        # make itself needs a shell to run each recipe line - without
        # bash resolvable, make fails immediately with a CreateProcess
        # error before ever attempting the proof.
        bash_path = _find_bash()

        if bash_path:
            logger.info("[EQY] bash: %s", bash_path)
            bash_dir = str(Path(bash_path).parent)
            if bash_dir not in env["PATH"].split(os.pathsep):
                env["PATH"] = bash_dir + os.pathsep + env["PATH"]
        else:
            logger.warning(
                "[EQY] bash not found - make's recipe steps will fail "
                "with \"CreateProcess(...) failed\". Install Git for "
                "Windows (provides usr/bin/bash.exe) and restart the "
                "backend."
            )

        # -----------------------------------------
        # .eqy config: baseline ("gold") vs
        # candidate ("gate"), proven via the
        # bundled sby/smtbmc/bitwuzla strategy
        # -----------------------------------------

        work_dir = Path(cwd)

        work_dir.mkdir(
            parents=True,
            exist_ok=True,
        )

        config = (
            "[gold]\n"
            f'read_verilog -sv "{gold.as_posix()}"\n'
            f"prep -top {top_module}\n"
            "memory_map\n"
            "\n"
            "[gate]\n"
            f'read_verilog -sv "{gate.as_posix()}"\n'
            f"prep -top {top_module}\n"
            "memory_map\n"
            "\n"
            "[strategy sby]\n"
            "use sby\n"
            "depth 2\n"
            "engine smtbmc bitwuzla\n"
        )

        config_path = work_dir / f"{job_name}.eqy"

        config_path.write_text(
            config,
            encoding="utf-8",
        )

        command = [
            str(self.eqy),
            "-f",
            "-d",
            job_name,
            str(config_path),
        ]

        logger.info("[EQY] STARTED")
        logger.info("[EQY] Executable: %s", self.eqy)
        logger.info("[EQY] Config file: %s", config_path)
        logger.info("[EQY] Gold RTL: %s", gold)
        logger.info("[EQY] Candidate RTL: %s", gate)
        logger.info("[EQY] Top module: %s", top_module)
        logger.info("[EQY] Working directory: %s", work_dir)
        logger.info("[EQY] Command: %s", command)
        logger.info("[EQY] .eqy contents:\n%s", config)

        result = await run_command(
            command,
            cwd=str(work_dir),
            timeout=300,
            env=env,
        )

        logger.info("[EQY] RETURN CODE: %s", result.return_code)
        logger.info(
            "[EQY] STDOUT:\n%s",
            result.stdout.strip() or "(empty)",
        )
        logger.info(
            "[EQY] STDERR:\n%s",
            result.stderr.strip() or "(empty)",
        )

        return result

    def read_partition_verdicts(
        self,
        job_dir: Path,
    ) -> dict[str, str] | None:
        """
        Read eqy's own `summary_targets.list` and the per-partition sby
        `status` files it points to, directly - this is the real formal
        engine's ground truth, written straight to disk by sby.

        Why this is needed: eqy's bundled Windows summary step shells
        out to `make`, which runs a `while read f; do grep PASS $f; ...`
        loop reading `summary_targets.list`. That file is written with
        CRLF line endings on Windows; bash's `read` only strips the
        trailing `\\n`, so `f` ends up as e.g.
        "strategies/<name>/sby/status\\r" - a path with a literal
        trailing carriage return that never exists on disk. grep then
        reports "No such file or directory" for every partition, and
        eqy prints "Failed to prove equivalence" and exits with
        DONE (FAIL, rc=2) - even when the underlying sby/SMT engine
        genuinely proved equivalence. This reads the same status files
        the summary step was trying (and Windows-failing) to grep,
        after correctly stripping line endings ourselves, so the actual
        proof result is never misreported.

        Returns None if summary_targets.list doesn't exist at all,
        meaning eqy never got far enough to attempt any partition (a
        real setup/tool error, not this text-parsing bug) - callers
        should fall back to parsing eqy's own stdout/stderr in that
        case.
        """

        targets_file = job_dir / "summary_targets.list"

        if not targets_file.exists():
            return None

        verdicts: dict[str, str] = {}

        for line in targets_file.read_text(encoding="utf-8").splitlines():

            relative_path = line.strip()

            if not relative_path:
                continue

            status_file = job_dir / relative_path

            if not status_file.exists():
                verdicts[relative_path] = "MISSING"
                continue

            verdicts[relative_path] = (
                status_file.read_text(encoding="utf-8").strip()
            )

        return verdicts
