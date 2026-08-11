from datetime import datetime

from pydantic import BaseModel


class DesignResponse(BaseModel):
    id: str
    project_id: str

    name: str
    filename: str
    language: str

    version: int

    file_size: int

    status: str

    created_at: datetime
    updated_at: datetime


class DesignListResponse(BaseModel):
    designs: list[DesignResponse]
    total: int