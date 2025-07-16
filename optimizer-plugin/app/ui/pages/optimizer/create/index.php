<?php

?>

<script type="text/javascript">
    const $ = jQuery
    const ENVIRONMENT = <?php echo json_encode(ENVIRONMENT); ?>;
</script>

<div class="page-content">
    <main>

        <section id="upload-section" class="project-card">
            <h3>Cargar archivo Excel</h3>
            <div style="display: flex; gap: 1rem; align-items: center; justify-content: space-between;">
                <input type="file" id="excel-upload" accept=".xlsx,.xls" />
                <button id="upload-and-create-order">📥 Crear pedido desde Excel</button>
                <a href="<?php echo admin_url('admin-ajax.php?action=download_order_template'); ?>"
                   class="download-template-btn"
                   download>
                    📥 Descargar Modelo
                </a>
            </div>


        </section>


        <section id="board-specs" class="project-card">
            <details open>
                <summary>
                    <div style="display: flex; justify-content: flex-start; align-items: baseline;">
                        <h3>Placa & Especificaciones de Canto y Corte</h3>
                    </div>
                </summary>
                <div class="form-grid">
                    <div class="form-group">
                        <label><strong>Dimensiones de placa (estándard)</strong></label>
                        <p>2600mm x 1830mm</p>
                    </div>
                    <div class="form-group">
                        <label><strong>Tipos de Cantos</strong></label>
                        <ul>
                            <li><b>Canto 0.4mm</b></li>
                            <li><b>Canto 2mm</b></li>
                        </ul>
                    </div>
                    <div class="form-group">
                        <label><strong>Restricciones de corte</strong></label>
                        <p>Cortes mínimos de: <b>80mm</b><br>
                            Rstricción de seguridad: No se permiten cortes menores a <b>350mm x 100 mm</b></p>
                    </div>
                </div>
            </details>
        </section>

        <section id="project" class="project-card">
            <h3>Información de proyecto</h3>
            <div class="form-grid">
                <div class="form-group">
                    <label for="project-name">Nombre de proyecto</label>
                    <input type="text" id="project-name" placeholder="Proyecto mueble" />
                </div>
                <div class="form-group">
                    <label for="project-name">Nombre de cliente</label>
                    <input type="text" id="customer-name" placeholder="Lionel messi" />
                </div>
                <div class="form-group">
                    <label for="customer-nid">DNI de cliente</label>
                    <input type="number" id="customer-nid" placeholder="DNI de cliente" />
                </div>
                <div class="form-group">
                    <label for="customer-email">Email de cliente</label>
                    <input type="email" id="customer-email" placeholder="email" />
                </div>
            </div>
        </section>

        <section id="board-configs" class="project-card">
            <details open>
                <summary>
                    <span style="display: flex; justify-content: flex-start; align-items: baseline;">
                        <h3>Configuración de placas</h3>
                    </span>
                </summary>
                <div class="form-grid">

                    <div class="form-group">
                        <label for="board-type"><strong>Dimensiones de placa</strong></label>
                        <select id="board-type">
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="broad-banding"><strong>Canto 2mm</strong></label>
                        <select id="broad-banding">
                            <option selected disabled>Selecciona una opción</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="narrow-banding"><strong>Canto 0.4mm</strong></label>
                        <select id="narrow-banding">
                            <option selected disabled>Selecciona una opción</option>
                        </select>
                    </div>

                </div>
            </details>
        </section>

        <section>
            <table id="list-table" border="1" cellspacing="0" cellpadding="8">
                <thead>
                <tr>
                    <th rowspan="3">#</th>
                    <th rowspan="3">Cant</th>
                    <th rowspan="3">Largo <br>(mm)</th>
                    <th rowspan="3">Ancho <br>(mm)</th>
                    <th rowspan="3">Veta</th>
                    <th colspan="1">Cantos</th>
                    <th rowspan="2">Nombre -<br>Comentarios</th>
                    <th rowspan="2">Opciones</th>
                </tr>
                </thead>
                <tbody id="rows-list">
                </tbody>
            </table>

            <div style="display: flex; justify-content: flex-end;">
                <button class="add-rows">
                    ➕ Agregar más cortes
                </button>
            </div>

            <div style="margin-top: 20px;">
                <button id="optimizar" class="optimize-button">
                    ⚙️ Optimizar cortes
                </button>
            </div>


        </section>

    </main>
</div>

<dialog id="error-modal">
    <h3>Error:</h3>
    <p id="error-message"></p>
    <button onclick="document.getElementById('error-modal').close()">Cerrar</button>
</dialog>

<dialog id="edges-modal">
    <h3>Configuración de Cantos</h3>
    <p style="margin-bottom: 10px;">Haz clic en un borde para aplicar <strong>canto fino</strong> (azul), doble clic para <strong>canto grueso</strong> (rojo), y un tercer clic para quitarlo.</p>

    <div class="edge-wrapper">
        <div class="edge-border top-border" data-side="top"></div>
        <div class="edge-border right-border" data-side="right"></div>
        <div class="edge-border bottom-border" data-side="bottom"></div>
        <div class="edge-border left-border" data-side="left"></div>
        <div id="edge-selector" class="edge-selector">
            <div class="edge-box" style="height: 100px; width: 100px; cursor: none;"></div>
        </div>
    </div>

    <div class="legend" style="margin-top: 100px;">
        <p>
            <span class="legend-item" style="display:inline-block; width:16px; height:4px; background-color:red; "></span>
            Grueso (23mm) <span id="edge-grueso"></span>
        </p>

        <p>
            <span class="legend-item" style="display:inline-block; width:16px; height:4px; background-color:blue;"></span>
            Fino (0.4mm) <span id="edge-fino"></span>
        </p>
    </div>

    <div style="text-align: right; margin-top: 20px;">
        <button onclick="document.getElementById('edges-modal').close()">Cerrar</button>
    </div>
</dialog>

<div id="loading-indicator" class="loader-overlay" style="display: none;">
    <div class="loader-spinner"></div>
</div>

<script>
    jQuery(document).ready(function() {
        let core = new Core()
        let presenter = new CreateOrderPresenter(core)
    });
</script>

<style>
    .edge-wrapper {
        position: relative;
        width: 150px;
        height: 150px;
        margin: 100px auto 25px auto;
    }

    .edge-selector {
        width: 200px;
        height: 100px;
        /*background-color: #f0f0f0;*/
        position: absolute;
        top: 25px;
        left: 1px;
        z-index: 1;
        text-align: center;
    }

    .edge-border {
        position: absolute;
        background-color: transparent;
        z-index: 2;
    }

    .top-border {
        top: 1px;
        left: 25px;
        width: 200px;
        height: 10px;
        border-top: 4px solid black;
        cursor: pointer;
    }

    .bottom-border {
        bottom: -25px;
        left: 25px;
        width: 200px;
        height: 10px;
        border-bottom: 4px solid black;
        cursor: pointer;
    }

    .left-border {
        top: 25px;
        left: -25px;
        width: 10px;
        height: 129px;
        border-left: 4px solid black;
        cursor: pointer;
    }

    .right-border {
        text-align: center;
        top: 25px;
        right: -100px;
        width: 10px;
        height: 130px;
        border-right: 4px solid black;
        cursor: pointer;
    }

</style>

