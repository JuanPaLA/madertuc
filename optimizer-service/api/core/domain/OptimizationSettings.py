class OptimizationSettings:
    def __init__(self, width: int, height: int, cut_width: int = 0.5, margin: int = 5):
        self.width = width
        self.height = height
        self.cut_width = cut_width
        self.margin = margin

    @property
    def usable_width(self) -> float:
        """Width minus margins on both sides."""
        return max(0.0, self.width - 2 * self.margin)

    @property
    def usable_height(self) -> float:
        """Height minus margins on both sides."""
        return max(0.0, self.height - 2 * self.margin)
