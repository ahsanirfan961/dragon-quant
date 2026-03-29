from pydantic import BaseModel


class DomainSummary(BaseModel):
    id: str
    label: str
    description: str


class SidebarItem(BaseModel):
    id: str
    label: str
    description: str


class SidebarSection(BaseModel):
    id: str
    label: str
    items: list[SidebarItem]


class DomainNavigationResponse(BaseModel):
    domain_id: str
    sections: list[SidebarSection]
