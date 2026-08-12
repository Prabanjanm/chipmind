from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException, status
from fastapi import UploadFile

from app.services.project_service import (
    project_service,
)
from app.storage import (
    designs_store,
    file_store,
)
from app.utils.ids import generate_id
from app.utils.validation import (
    detect_rtl_language,
    validate_rtl_filename,
)


class DesignService:

    async def upload_design(
        self,
        project_id: str,
        file: UploadFile,
    ) -> dict:

        await project_service.get_project(
            project_id
        )

        if not file.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Filename is required",
            )

        try:
            validate_rtl_filename(
                file.filename
            )
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(exc),
            ) from exc

        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded RTL file is empty",
            )

        if not content.endswith(b"\n"):
            # Verilator (-Wall) treats a missing trailing newline as a
            # fatal EOFNEWLINE error, not just a warning. Same fix
            # already applied to Gemini-generated candidates in
            # optimization_service.py - a formatting quirk in the
            # source file shouldn't fail lint before analysis even runs.
            content += b"\n"

        designs = await designs_store.read()

        project_designs = [
            design
            for design in designs
            if design["project_id"] == project_id
        ]

        version = (
            max(
                (
                    design["version"]
                    for design in project_designs
                ),
                default=0,
            )
            + 1
        )

        design_id = generate_id("design")

        now = datetime.now(timezone.utc)

        safe_filename = Path(
            file.filename
        ).name

        relative_path = (
            f"designs/uploads/"
            f"{project_id}/"
            f"v{version}/"
            f"{safe_filename}"
        )

        await file_store.save(
            relative_path,
            content,
        )

        design = {
            "id": design_id,
            "project_id": project_id,
            "name": Path(
                safe_filename
            ).stem,
            "filename": safe_filename,
            "language": detect_rtl_language(
                safe_filename
            ),
            "version": version,
            "file_size": len(content),
            "status": "uploaded",
            "storage_path": relative_path,
            "created_at": now.isoformat(),
            "updated_at": now.isoformat(),
        }

        designs.append(design)

        await designs_store.write(
            designs
        )

        return design

    async def list_designs(
        self,
        project_id: str | None = None,
    ) -> list[dict]:

        designs = await designs_store.read()

        if project_id:
            designs = [
                design
                for design in designs
                if design["project_id"]
                == project_id
            ]

        return designs

    async def save_optimized_version(
        self,
        project_id: str,
        filename: str,
        content: bytes,
    ) -> dict:
        """
        Persist an accepted AI-optimized RTL candidate as the new,
        latest version of a design (same versioning scheme as
        upload_design, minus the multipart-upload-specific validation).
        """

        designs = await designs_store.read()

        project_designs = [
            design
            for design in designs
            if design["project_id"] == project_id
        ]

        version = (
            max(
                (
                    design["version"]
                    for design in project_designs
                ),
                default=0,
            )
            + 1
        )

        design_id = generate_id("design")

        now = datetime.now(timezone.utc)

        safe_filename = Path(filename).name

        relative_path = (
            f"designs/uploads/"
            f"{project_id}/"
            f"v{version}/"
            f"{safe_filename}"
        )

        await file_store.save(
            relative_path,
            content,
        )

        design = {
            "id": design_id,
            "project_id": project_id,
            "name": Path(safe_filename).stem,
            "filename": safe_filename,
            "language": detect_rtl_language(safe_filename),
            "version": version,
            "file_size": len(content),
            "status": "optimized",
            "storage_path": relative_path,
            "created_at": now.isoformat(),
            "updated_at": now.isoformat(),
        }

        designs.append(design)

        await designs_store.write(designs)

        return design

    async def get_design(
        self,
        design_id: str,
    ) -> dict:

        designs = await designs_store.read()

        for design in designs:
            if design["id"] == design_id:
                return design

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Design not found",
        )


design_service = DesignService()