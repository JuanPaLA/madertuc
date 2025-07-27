<?php

?>

<script type="text/javascript">
    const $ = jQuery
    const PUBLIC_URL = <?php echo json_encode(PUBLIC_URL); ?>;
</script>

<div class="page-content">
    <main>
        <section id="filters" class="card-section" style="display: flex; justify-content: flex-end; margin-top: 15px;border-top: 1px solid #ccc;border-bottom: 1px solid #ccc; padding: 5px; align-items: center;">

            <div style="display: flex; flex-direction: column;">
                <label for="search-filter">🔍 Bucar por nombre de proyecto, dni o email de cliente</label>
                <input type="search" id="search-filter" maxlength="100">
            </div>

            <div id="pagination">
                <p>
                    <span id="from"></span>
                    <span>-</span>
                    <span id="to"></span>
                    <span> of </span>
                    <span id="off"></span>
                </p>
                <p style="margin-left: 25px;">
                    <span id="prev-page">Prev</span>
                    <span id="next-page">Next</span>
                </p>
            </div>
        </section>

        <section>
            <table id="results">
                <thead>
                <tr>
                    <th># <span id="order-id-column"></span></th>
                    <th>Cliente</th>
                    <th>Proyecto</th>
                    <th>Placa</th>
                    <th>Creación</th>
                    <th>Acciones</th>
                </tr>
                </thead>
                <tbody id="results-list"></tbody>
            </table>
        </section>
    </main>
</div>

<div id="loading-indicator" class="loader-overlay" style="display: none;">
    <div class="loader-spinner"></div>
</div>


<script type="text/javascript">
    jQuery(document).ready(function() {
        console.log(ubix_params)
        let orders = Order.mapList(ubix_params.orders)
        let pagination_ = ubix_params.pagination

        let pagination = new Pagination(pagination_.limit, pagination_.offset)
        let totalCount = ubix_params.total_count;
        let core = new Core()

        let presenter = new ResultsOrderPresenter(core, orders, pagination, totalCount)
    })
</script>
