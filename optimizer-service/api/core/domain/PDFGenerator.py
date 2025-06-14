from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime
from typing import List, Dict

from opcut.common import Used

from api.core.domain import OptimizationSettings
from api.core.domain.Row import Row


@dataclass(frozen=True)
class OrderData:
    id: int
    project_name: str
    customer_name: str
    customer_nid: str
    created_at: datetime
    updated_at: datetime
    pieces: List[Row]

    from typing import Dict

    @staticmethod
    def from_dict(data: Dict) -> 'OrderData':
        return OrderData(
            id=data["id"],
            project_name=data["project_name"],
            customer_name=data["customer_name"],
            customer_nid=data["customer_nid"],
            created_at=datetime.fromisoformat(data["created_at"]),
            updated_at=datetime.fromisoformat(data["updated_at"]),
            pieces=[Row.from_dict(row) for row in data["rows"]]
        )




@dataclass(frozen=True)
class OptimizationData:
    renders: Dict[str, str]       # panel_id → SVG content
    used: List[Used]

    @staticmethod
    def from_dict(data: dict) -> 'OptimizationData':

        return OptimizationData(
            renders=data.get("renders", {}),
            used=data.get("used", [])
        )


class PDFGenerator(ABC):
    @abstractmethod
    def generate(self, settings: OptimizationSettings, order: OrderData, optimization: OptimizationData) -> bytes:
        pass
