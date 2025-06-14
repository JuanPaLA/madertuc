from api.core.Core import Core
from api.core.domain import Optimizer
from api.core.domain.Generator import Generator
from api.core.infrastructure.OpCutOptimizer import OpCutOptimizer
from api.core.infrastructure.SVGGenerator import SVGGenerator


def default_core() -> Core:
    optimizer: Optimizer = OpCutOptimizer()
    generator: Generator = SVGGenerator()
    return Core(optimizer, generator)
