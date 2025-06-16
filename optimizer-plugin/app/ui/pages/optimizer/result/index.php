<?php

?>

<div class="page-content order-detail">
    <main class="container">
        <div style="display:flex; justify-content: flex-end; margin: 10px 0;">
            <button id="header-print-button">🖨️ Imprimir Orden de trabajo</button>
        </div>
        <!-- Order Details -->
        <section id="order-details" class="card-section">
            <h2>Detalles del Pedido</h2>
            <div class="order-info project-card">
                <div><strong>Proyecto:</strong> <span id="project-name"></span></div>
                <div><strong>Cliente:</strong> <span id="customer-name"></span></div>
                <div><strong>DNI:</strong> <span id="customer-nid"></span></div>
                <div><strong>EMAIL:</strong> <span id="customer-email"></span></div>
                <div><strong>Fecha creación:</strong> <span id="created-at"></span></div>
                <div><strong>Última actualización:</strong> <span id="updated-at"></span></div>
            </div>
        </section>

        <!-- Board Details -->
        <section id="board-details" class="card-section">
            <h2>Placa & Bordes</h2>
            <div class="order-info project-card">
                <div><strong>Placa:</strong> <span id="board-type"></span></div>
                <div><strong>Borde Fino:</strong> <span id="narrow-banding"></span></div>
                <div><strong>Border Grueso:</strong> <span id="broad-banding"></span></div>
            </div>
        </section>

        <!-- Requested Pieces -->
        <section id="order-request" class="card-section">
            <h2>Piezas Solicitadas</h2>
            <table class="request-table">
                <thead>
                <tr>
                    <th>#</th>
                    <th>Cantidad</th>
                    <th>Base</th>
                    <th>Altura</th>
                    <th>Veta</th>
                    <th>Cantos</th>
                    <th>Comentarios</th>
                </tr>
                </thead>
                <tbody id="request-list"></tbody>
            </table>
        </section>

        <!-- Optimization Result -->
        <section id="order-result" class="card-section">
            <h2>Resultado de la Optimización</h2>

                <div id="optimized-pieces" class="result-list">

                </div>

        </section>
    </main>
</div>

<div id="loading-indicator" class="loader-overlay" style="display: none;">
    <div class="loader-spinner"></div>
</div>

<div id="pdf-container" style="display: block; visibility: hidden;"></div>

<script>
    jQuery(document).ready(function() {

        console.log(params)
        let order = Order.map(params.order)
        let optimization = Optimization.map(params.result, params.order.cutItems)

        let presenter = new ResultOrderPresenter(order, optimization)

    });
</script>
