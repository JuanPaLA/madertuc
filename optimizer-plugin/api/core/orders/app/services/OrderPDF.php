<?php

namespace OPTIMIZER\Api\core\orders\app\services;

use OPTIMIZER\Api\core\orders\domain\Optimization;
use OPTIMIZER\Api\core\orders\domain\OptimizationSettings;
use OPTIMIZER\Api\core\orders\domain\Order;
use OPTIMIZER\Api\core\orders\domain\OrderRender;
use TCPDF;

class OrderPDF implements OrderRender {
    private int $columnWidth;

    public function __construct() {
        $this->columnWidth = 210 / 2; // = 105 mm
    }

    public function generate(Order $order, Optimization $optimization, ?OptimizationSettings $settings = new OptimizationSettings(),): string {
        $pdf = new TCPDF('P', 'mm', 'A4', true, 'UTF-8', false);
        $this->removeMargins($pdf);

        $this->renderPages($pdf, $order, $optimization);

        return $pdf->Output('', 'S');
    }

    private function removeMargins(TCPDF $pdf): void {
        $pdf->SetMargins(0, 0, 0);
        $pdf->SetAutoPageBreak(true, 0);
    }

    private function renderPages(TCPDF $pdf, Order $order, Optimization $optimization): void {
        $uniquePanels = $optimization->getUniquePanelIds(); // array of panel IDs
        $totalPages = count($uniquePanels);

        foreach ($uniquePanels as $index => $panelId) {
            $pageNumber = $index + 1;

            $pdf->AddPage();
            $this->renderHeader($pdf, $order, $pageNumber, $totalPages, $panelId);
            $this->renderPanel($pdf, $order, $optimization, $pageNumber, $totalPages, $panelId);
        }
    }

    private function renderPanel(TCPDF $pdf, Order $order, Optimization $optimization, int $page, int $totalPages, string $panelId): void {
        // Set title font and position
        $pdf->SetFont('helvetica', 'B', 12);
        $pdf->SetXY(10, 30); // position under header

        // Generate panel title (example: "1 de 2600 x 1830   Placa Entera")
        $panel = $panelId;
        $index = $page;
        $width = 2600;
        $height = 1300;
        $panelTitle = "{$index} de {$width} x {$height}   Placa Entera";

        // Output title
        $pdf->Cell(0, 10, $panelTitle, 0, 1, 'C', false);

        // Get SVG string for this panel (should be an actual SVG string or file path)
        $svg = $optimization->render[$panelId] ?? '';

        if (!empty($svg)) {
            // Insert SVG – adjust width, height and coordinates as needed
            $x = 10;
            $y = 45;
            $w = 190; // Full width of the A4 minus margins
            $h = 0;   // Let TCPDF auto-calculate height

            $pdf->ImageSVG('@' . $svg, $x, $y, $w, $h, '', '', '', 0, false);
        } else {
            $pdf->SetFont('helvetica', 'I', 10);
            $pdf->SetXY(10, 50);
            $pdf->Cell(0, 10, 'No render available for this panel.', 0, 1, 'C');
        }
    }


    private function renderHeader(TCPDF $pdf, Order $order, int $page, int $totalPages, string $panelId): void {
        $clientName = $order->getCustomerName();
        $date = $order->getUpdatedAt()->format('d/m/Y');
        $time = $order->getUpdatedAt()->format('H:i:s');
        $orderId = $order->getId();

        $pdf->SetFont('helvetica', '', 9);

        $companyText = "Madertuc Sistemas:\nAv. Cabildo 4447 Yerba Buena, Tucumán. Argentina - 5411-4702-6879\nE-mail: comercial@madertuc.com.ar\n{$clientName}";
        $infoText = "Fecha: {$date}\n{$panelId}\nHoja: {$page}/{$totalPages}    {$time}\nNro.: {$orderId}";
        $pdf->SetXY(0, 0);
        $pdf->MultiCell($this->columnWidth * 69, 20, $companyText, 1, 'L', false, 1);

        $pdf->SetXY(125, 0);
        $pdf->MultiCell(w: $this->columnWidth * 29, h: 20, txt: $infoText, border: 1, align: 'L', fill: false, ln: 1, );
    }
}
