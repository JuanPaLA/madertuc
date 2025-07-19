<?php

namespace OPTIMIZER\Api\core\orders\infrastructure;

use OPTIMIZER\Api\core\orders\domain\Border;
use OPTIMIZER\Api\core\orders\domain\EdgeBanding;
use OPTIMIZER\Api\core\orders\domain\Order;
use OPTIMIZER\Api\core\orders\domain\OrderWriter;
use OPTIMIZER\Api\core\orders\domain\Row;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class PHPOfficeOrderWriter implements OrderWriter {
	private string $templateFilePath;
	private Spreadsheet $spreadsheet;

	public function __construct() {
		$this->templateFilePath = __DIR__ . '/../../../../statics/order-template.xlsx';
	}

	public function write(Order $order): string {
		$this->setup();

		$this->writeOrderDetails($order);

		$this->writeOrderRows($order);

		$tempDir = sys_get_temp_dir();
		$tempFileWithExtension = $tempDir . DIRECTORY_SEPARATOR . 'OPTIMIZACIÓN_' . $order->getCustomerName() . '.xlsx';
		$writer = IOFactory::createWriter($this->spreadsheet, 'Xlsx');
		$writer->save($tempFileWithExtension);

		return $tempFileWithExtension;
	}

	private function setup() {
		try {
			$this->spreadsheet = IOFactory::load($this->templateFilePath);
		} catch (\Exception $e) {
			error_log($e->getMessage());
		}
	}

	private function writeOrderDetails(Order $order): void {
		$sheet = $this->spreadsheet->getActiveSheet();

		$sheet->setCellValue('C4', $order->getProjectName());
		$sheet->setCellValue('C5', $order->getCustomerName());
		$sheet->setCellValue('C6', $order->getCustomerNID());
		$sheet->setCellValue('C7', $order->getCustomerEmail());

		$sheet->setCellValue('G4', $order->config?->boardType);
		$sheet->setCellValue('G5', $order->config?->narrowBanding);
		$sheet->setCellValue('G6', $order->config?->broadBanding);
	}

	private function writeOrderRows(Order $order): void {
		$initialRow = 10;
		$sheet = $this->spreadsheet->getActiveSheet();

		foreach ($order->rows as $i => $row) {
			$excelRow = $initialRow + $i;
			$this->writeRow($sheet, $row, $excelRow);
		}
	}


	private function writeRow( Worksheet $sheet, Row $row, int $excelRow): void {
		$sheet->setCellValue("A{$excelRow}", $row->rowId);
		$sheet->setCellValue("B{$excelRow}", $row->quantity);
		$sheet->setCellValue("C{$excelRow}", $row->height);
		$sheet->setCellValue("D{$excelRow}", $row->base);
		$sheet->setCellValue("E{$excelRow}", $row->grain->value ?? (string)$row->grain);
		$sheet->setCellValue("F{$excelRow}", $row->comments ?? '');

		$bandingMap = [
			'left' => '',
			'right' => '',
			'top' => '',
			'bottom' => ''
		];

		/** @var Border $border */
		foreach ($row->borders as $border) {
			$edge = $border->edge->value;
			$banding = $border->edgeBanding;

			$bandingMap[$edge] = match($banding) {
				EdgeBanding::FINO => '1',
				EdgeBanding::GRUESO => '2',
				default => ''
			};
		}

		$sheet->setCellValue("H{$excelRow}", $bandingMap['left']);
		$sheet->setCellValue("J{$excelRow}", $bandingMap['right']);
		$sheet->setCellValue("L{$excelRow}", $bandingMap['top']);
		$sheet->setCellValue("N{$excelRow}", $bandingMap['bottom']);
	}



}