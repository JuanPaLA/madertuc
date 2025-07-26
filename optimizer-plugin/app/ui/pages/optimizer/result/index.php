<?php

?>

<script type="text/javascript">
    const PUBLIC_URL = <?php echo json_encode(PUBLIC_URL); ?>;
</script>

<div class="page-content order-detail">
    <main class="container">
        <div style="display:flex; justify-content: flex-end; margin: 10px 0;">
            <a href="" id="edit-order-button" class="edit-order-btn">Editar orden</a>
            <button id="header-print-button">🖨️ Imprimir Orden de trabajo</button>
            <a href="" id="header-excel-button">🖨️ Descargar Excel</a>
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

        let order = Order.map(ubix_params.order)
        let optimization = Optimization.map(ubix_params.result, ubix_params.order.cutItems)

        console.log(optimization.unUsed)

        let presenter = new ResultOrderPresenter(order, optimization)
    });
</script>
