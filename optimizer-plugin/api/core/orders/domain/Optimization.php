<?php

namespace OPTIMIZER\Api\core\orders\domain;

class Optimization {
    public readonly int $panelCount;
    /*** @var Panel[] */
    public array $panels;

    /**
     * @param int $id
     * @param int $orderId
     * @param UnUsed[] $unUsed
     * @param Used[] $used
     * @param array $render
     * @param CutItem[] $cutItems
     */
    public function __construct(
        public readonly int $id,
        public readonly int $orderId,
        public readonly array $unUsed,
        public readonly array $used,
        public readonly array $render,
        public readonly array $cutItems,
    ) {
        $this->panelCount = $this->countUniquePanelIds();
        $this->panels = $this->buildPanels($this->cutItems);
    }

    /**
     * @param CutItem[] $cutItems
     * @return Panel[]
     */
    private function buildPanels(array $cutItems): array {
        $panels = [];

        // Index cutItems by rowId for quick lookup
        $cutItemsByRowId = [];
        foreach ($cutItems as $cutItem) {
            $cutItemsByRowId[$cutItem->rowId] = $cutItem;
        }

        foreach ($this->getUniquePanelIds() as $panelId) {
            // Filter used and unused cuts for this panel
            $usedCuts = array_filter($this->used, fn($used) => $used->panelId == $panelId);
            $unUsedCuts = array_filter($this->unUsed, fn($unUsed) => $unUsed->panelId == $panelId);

            // Count and sum surfaces
            $usedSurface = 0.0;
            foreach ($usedCuts as $used) {
                if (isset($cutItemsByRowId[$used->itemId])) {
                    $cutItem = $cutItemsByRowId[$used->itemId];
                    $width = $cutItem->can_rotate && $used->rotate ? $cutItem->height : $cutItem->width;
                    $height = $cutItem->can_rotate && $used->rotate ? $cutItem->width : $cutItem->height;
                    $usedSurface += $width * $height;
                }
            }

            $unUsedSurface = 0.0;
            foreach ($unUsedCuts as $unUsed) {
                $unUsedSurface += $unUsed->width * $unUsed->height;
            }

            $totalSurface = $usedSurface + $unUsedSurface;
            $usedPercentage = $totalSurface > 0 ? ($usedSurface / $totalSurface) * 100 : 0;
            $unUsedPercentage = $totalSurface > 0 ? ($unUsedSurface / $totalSurface) * 100 : 0;

            // Create Panel
            $panels[] = new Panel(
                panelId: $panelId,
                cuts: count($usedCuts) + count($unUsedCuts),
                unUsedCuts: count($unUsedCuts),
                usedCuts: count($usedCuts),
                unUsedSurface: $unUsedPercentage,
                usedSurface: $usedPercentage
            );
        }

        return $panels;
    }


    /**
     * @return string[] Unique panel IDs
     */
    public function getUniquePanelIds(): array {
        $panelIds = [];

        foreach ($this->used as $used) {
            $panelIds[$used->panelId] = true;
        }

        return array_unique(array_keys($panelIds));
    }


    function countUniquePanelIds(): int {
        $panelIds = [];

        foreach ($this->used as $used) {
            $panelIds[$used->panelId] = true;
        }

        return count($panelIds);
    }
}