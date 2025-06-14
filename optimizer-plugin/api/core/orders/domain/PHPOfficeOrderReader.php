<?php

namespace OPTIMIZER\Api\core\orders\domain;

use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;
use OPTIMIZER\Api\core\orders\domain\dtos\RowDto;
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
            project_name: (string) $this->sheet->getCell('B1')->getValue(),
            customer_nid: (string) $this->sheet->getCell('B3')->getValue(),
            customer_name: (string) $this->sheet->getCell('B2')->getValue(),
            customer_email: (string) $this->sheet->getCell('B4')->getValue(),
            rows: $this->getRowsDto()
        );
    }

    public function getProjectConfig(): ProjectConfig {
        $this->ensureSheetIsLoaded();

        return new ProjectConfig(
            boardType: (string) $this->sheet->getCell('F1')->getValue(),
            narrowBanding: (string) $this->sheet->getCell('F2')->getValue(),
            broadBanding: (string) $this->sheet->getCell('F3')->getValue()
        );
    }

    public function getRowsDto(): array {
        $this->ensureSheetIsLoaded();

        $rows = [];
        $startRow = 7;

        for ($i = $startRow; $i < 1000; $i++) {
            $rowNumber = $this->sheet->getCell("A{$i}")->getValue();
            $quantity = $this->sheet->getCell("B{$i}")->getValue();
            $base = $this->sheet->getCell("C{$i}")->getValue();
            $height = $this->sheet->getCell("D{$i}")->getValue();

            if (empty($rowNumber) || empty($quantity) || empty($base) || empty($height)) {
                continue;
            }

            $grain = (string) $this->sheet->getCell("E{$i}")->getValue() ?: 'LIBRE';

            $edgeBandings = [
                'top' => (string) $this->sheet->getCell("F{$i}")->getValue() ?: '',
                'right' => (string) $this->sheet->getCell("G{$i}")->getValue() ?: '',
                'bottom' => (string) $this->sheet->getCell("H{$i}")->getValue() ?: '',
                'left' => (string) $this->sheet->getCell("I{$i}")->getValue() ?: ''
            ];

            $comments = (string) $this->sheet->getCell("J{$i}")->getValue() ?? '';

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
