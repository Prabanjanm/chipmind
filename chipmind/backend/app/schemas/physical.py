from pydantic import BaseModel


class PhysicalDesignRequest(BaseModel):
    top_module: str


class PhysicalDesignResult(BaseModel):
    id: str
    design_id: str
    project_id: str
    top_module: str
    status: str
    openroad_version: str | None = None
    liberty_path: str | None = None
    tech_lef_path: str | None = None
    cell_lef_path: str | None = None
    netlist_path: str | None = None
    def_path: str | None = None
    json_path: str | None = None
    cell_count: int | None = None
    net_count: int | None = None
    die_width_um: float | None = None
    die_height_um: float | None = None
    core_width_um: float | None = None
    core_height_um: float | None = None
    die_area_um2: float | None = None
    core_area_um2: float | None = None
    placement_status: str | None = None
    routing_status: str | None = None
    error: str | None = None
    created_at: str
