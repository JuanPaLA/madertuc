from opcut.common import Panel

from api.core.domain.OptimizationSettings import OptimizationSettings


def make_panel(panel_name, settings: OptimizationSettings):
    return Panel(panel_name, width=settings.width, height=settings.height)
