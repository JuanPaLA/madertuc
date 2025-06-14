from api.core.app.Calculate.Calculate import Calculate
from api.core.domain import Optimizer
from api.core.domain.Generator import Generator
from api.core.domain.PDFGenerator import PDFGenerator
from api.core.infrastructure.CairoPDFGenerator import CairoPDFGenerator


class Core:
    def __init__(self, optimizer: Optimizer, generator: Generator):
        self.__optimizer = optimizer
        self.__generator = generator
        self.__pdf_generator = CairoPDFGenerator()

    def calculate(self):
        return Calculate(self.__optimizer, self.__generator)

    def pdf_generator(self):
        return self.__pdf_generator