import asyncio

from app.core.config import settings
from app.tools.verilator import VerilatorTool
from app.tools.yosys import YosysTool


async def main():

    rtl = r"E:\oss-cad-suite-windows-x64-20260811\oss-cad-suite\test_chip\alu.v"

    verilator = VerilatorTool(settings.oss_cad_suite)
    result = await verilator.lint(rtl)

    print("===== VERILATOR =====")
    print("Return code:", result.return_code)
    print(result.stdout)
    print(result.stderr)

    yosys = YosysTool(settings.oss_cad_suite)
    result = await yosys.synthesize(
        rtl_file=rtl,
        top_module="alu",
    )

    print("===== YOSYS =====")
    print("Return code:", result.return_code)
    print(result.stdout)
    print(result.stderr)


if __name__ == "__main__":
    asyncio.run(main())