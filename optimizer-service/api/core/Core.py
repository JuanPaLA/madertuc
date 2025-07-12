from api.core.app.Calculate.Calculate import Calculate
from api.core.domain import Optimizer
from api.core.domain.Generator import Generator


class Core:
    def __init__(self, optimizer: Optimizer, generator: Generator):
        self.__optimizer = optimizer
        self.__generator = generator

    def calculate(self):
        return Calculate(self.__optimizer, self.__generator)