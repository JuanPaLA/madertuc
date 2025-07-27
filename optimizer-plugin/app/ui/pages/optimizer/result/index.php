<?php

?>

<script type="text/javascript">
    const PUBLIC_URL = <?php echo json_encode(PUBLIC_URL); ?>;
</script>

<div class="page-content">

    <nav class="sidebar-nav">
        <div class="sidebar-logo">
            <span>🪚</span>
            <b>Madertuc</b>
        </div>
        <ol class="sidebar-breadcrumb">
            <li><a href="#order-details">Detalles del Pedido</a></li>
            <li><a href="#board-details">Placa & Bordes</a></li>
            <li><a href="#supply-details">Insumos de producción</a></li>
            <li><a href="#order-request">Piezas Solicitadas</a></li>
            <li><a href="#order-result">Resultado</a></li>
        </ol>
    </nav>


    <main class="container">

        <div style="display:flex; justify-content: flex-end; margin: 10px 0;">
            <a href="" id="edit-order-button" class="edit-order-btn">Editar orden</a>
            <button id="header-print-button">🖨️ Imprimir Orden de trabajo</button>
            <a href="" id="header-excel-button">🖨️ Descargar Excel</a>
        </div>

        <!-- Order Details -->
        <section id="order-details" class="card-section" style="background-color: white;">
            <h2>Detalles del Pedido</h2>
            <table class="order-info project-card table-info">
                <tbody>
                <tr><th>Proyecto:</th> <td id="project-name"></td></tr>
                <tr><th>Cliente:</th> <td id="customer-name"></td></tr>
                <tr><th>DNI:</th> <td id="customer-nid"></td></tr>
                <tr><th>Email:</th> <td id="customer-email"></td></tr>
                <tr><th>Fecha creación:</th> <td id="created-at"></td></tr>
                <tr><th>Última actualización:</th> <td id="updated-at"></td></tr>
                </tbody>
            </table>
        </section>

        <!-- Board Details -->
        <section id="board-details" class="card-section"  style="background-color: white;">
            <h2>Placa & Bordes</h2>
            <table class="order-info project-card table-info">
                <tbody>
                <tr><th>Placa:</th> <td id="board-type"></td></tr>
                <tr><th>Borde Fino:</th> <td id="narrow-banding"></td></tr>
                <tr><th>Borde Grueso:</th> <td id="broad-banding"></td></tr>
                </tbody>
            </table>
        </section>

        <!-- Supplies Detaisl -->
        <section id="supply-details" class="card-section">
            <h2>Detalles/Insumos de producción</h2>
            <div class="order-info project-card">
                <table class="supply-table">
                    <tbody>
                    <tr>
                        <th>Cantidad de placas:</th>
                        <td><span class="supply-value" id="board-count"></span><span class="unit">placas</span></td>
                    </tr>
                    <tr>
                        <th>Mts Borde Fino:</th>
                        <td><span class="supply-value" style="margin-right: 18px;" id="narrow-banding-length"></span> <span class="unit">mt</span></td>
                    </tr>
                    <tr>
                        <th>Mts Borde Grueso:</th>
                        <td><span class="supply-value" id="broad-banding-length" style="margin-right: 18px;"></span> <span class="unit">mt</span></td>
                    </tr>
                    </tbody>
                </table>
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
