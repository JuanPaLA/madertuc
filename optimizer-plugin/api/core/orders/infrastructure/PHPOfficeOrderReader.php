<?php

namespace OPTIMIZER\Api\core\orders\infrastructure;

use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;
use OPTIMIZER\Api\core\orders\domain\dtos\RowDto;
use OPTIMIZER\Api\core\orders\domain\OrderReader;
use OPTIMIZER\Api\core\orders\domain\ProjectConfig;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class PHPOfficeOrderReader implements OrderReader {
    private ?Worksheet $sheet = null;

    public function withFile(string $filePath): self {
        $spreadsheet = IOFactory::load($filePath);
        $this->sheet = $spreadsheet->getActiveSheet();

        return $this;
    }


    public function getOrderDto(): OrderDto {
        $this->ensureSheetIsLoaded();

        return new OrderDto(
            project_name: (string) $this->sheet->getCell('C4')->getValue(),
            customer_nid: (string) $this->sheet->getCell('C6')->getValue(),
            customer_name: (string) $this->sheet->getCell('C5')->getValue(),
            customer_email: strtolower($this->sheet->getCell('C7')->getValue()),
            rows: $this->getRowsDto()
        );
    }

    public function getProjectConfig(): ProjectConfig {
        $this->ensureSheetIsLoaded();

        return new ProjectConfig(
            boardType: (string) $this->sheet->getCell('F1')->getValue() ?: 'AGLOMERADO_M_BLANCO_SOFT',
            narrowBanding: (string) $this->sheet->getCell('F2')->getValue() ?: null,
            broadBanding: (string) $this->sheet->getCell('F3')->getValue() ?: null
        );
    }

    public function getRowsDto(): array {
        $this->ensureSheetIsLoaded();

        $rows = [];
        $startRow = 10;

        for ($i = $startRow; $i < 1000; $i++) {
            $rowNumber = $this->sheet->getCell("A{$i}")->getValue() ?: ($i - $startRow + 1);
            $quantity = $this->sheet->getCell("B{$i}")->getValue();
            $height = $this->sheet->getCell("C{$i}")->getValue();
            $base = $this->sheet->getCell("D{$i}")->getValue();

            if (empty($rowNumber) || empty($quantity) || empty($base) || empty($height)) {
                continue;
            }

            $grain = (string) $this->sheet->getCell("E{$i}")->getValue() ?: 'LIBRE';

            $edgeBandings = [
                'top' => (string) $this->sheet->getCell("L{$i}")->getValue() ?: '', //ANCHO A
                'right' => (string) $this->sheet->getCell("J{$i}")->getValue() ?: '', //LARGO B
                'bottom' => (string) $this->sheet->getCell("N{$i}")->getValue() ?: '', //ANCHO B
                'left' => (string) $this->sheet->getCell("H{$i}")->getValue() ?: '' //LARGO A
            ];

            $comments = (string) $this->sheet->getCell("F{$i}")->getValue() ?? '';

            $rows[] = new RowDto(
                row: (int) $rowNumber,
                quantity: (int) $quantity,
                base: (int) $base,
                height: (int) $height,
                grain: $grain,
                edgeBandings: $edgeBandings,
                comments: $comments
            );
        }

        return $rows;
    }


    private function ensureSheetIsLoaded(): void {
        if ($this->sheet === null) {
            throw new \LogicException("Excel file not loaded. Call withFile() first.");
        }
    }
}
