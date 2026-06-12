class Prestamo {

    constructor(monto, tasa, plazo) {
        this.monto = monto;
        this.tasa = tasa;
        this.plazo = plazo;
    }

    calcularPagoMensual() {

        const tasaMensual = this.tasa / 100 / 12;

        return (
            this.monto *
            (
                tasaMensual *
                Math.pow(1 + tasaMensual, this.plazo)
            ) /
            (
                Math.pow(1 + tasaMensual, this.plazo) - 1
            )
        );
    }

}

class TablaAmortizacion {

    constructor(prestamo) {
        this.prestamo = prestamo;
    }

    generar() {

        const pago = this.prestamo.calcularPagoMensual();

        const tasaMensual =
            this.prestamo.tasa / 100 / 12;

        let saldo = this.prestamo.monto;

        const tabla = [];

        let totalIntereses = 0;
        let totalCapital = 0;

        for (let mes = 1; mes <= this.prestamo.plazo; mes++) {

            const interes =
                saldo * tasaMensual;

            const capital =
                pago - interes;

            saldo -= capital;

            totalIntereses += interes;
            totalCapital += capital;

            tabla.push({
                mes,
                pago,
                capital,
                interes,
                saldo: saldo < 0 ? 0 : saldo
            });
        }

        return {
            tabla,
            totalIntereses,
            totalCapital,
            totalPagado:
                pago * this.prestamo.plazo
        };
    }
}

const formulario =
    document.getElementById("prestamoForm");

const resultado =
    document.getElementById("resultado");

const tablaBody =
    document.getElementById("tablaAmortizacion");

let datosActuales = [];

let grafico = null;

formulario.addEventListener(
    "submit",
    (e) => {

        e.preventDefault();

        const monto =
            Number(
                document.getElementById("monto").value
            );

        const tasa =
            Number(
                document.getElementById("tasa").value
            );

        const plazo =
            Number(
                document.getElementById("plazo").value
            );

        if (
            monto <= 0 ||
            tasa <= 0 ||
            plazo <= 0
        ) {
            alert(
                "Ingrese valores válidos"
            );
            return;
        }

        const prestamo =
            new Prestamo(
                monto,
                tasa,
                plazo
            );

        const amortizacion =
            new TablaAmortizacion(
                prestamo
            );

        const datos =
            amortizacion.generar();

        datosActuales = datos.tabla;

        mostrarResultados(
            prestamo,
            datos
        );
    }
);

function mostrarResultados(
    prestamo,
    datos
) {

    resultado.classList.remove(
        "hidden"
    );

    const pago =
        prestamo.calcularPagoMensual();

    document.getElementById(
        "pagoMensual"
    ).textContent =
        "$" + pago.toFixed(2);

    document.getElementById(
        "totalIntereses"
    ).textContent =
        "$" +
        datos.totalIntereses.toFixed(2);

    document.getElementById(
        "totalPagado"
    ).textContent =
        "$" +
        datos.totalPagado.toFixed(2);

    tablaBody.innerHTML = "";

    datos.tabla.forEach(
        (fila) => {

            tablaBody.innerHTML += `
            <tr>
                <td>${fila.mes}</td>
                <td>${fila.pago.toFixed(2)}</td>
                <td>${fila.capital.toFixed(2)}</td>
                <td>${fila.interes.toFixed(2)}</td>
                <td>${fila.saldo.toFixed(2)}</td>
            </tr>
        `;
        }
    );

    crearGrafico(datos);
}

function crearGrafico(datos) {

    const ctx =
        document.getElementById(
            "grafico"
        );

    if (grafico) {
        grafico.destroy();
    }

    grafico = new Chart(ctx, {
        type: "doughnut",

        data: {

            labels: [
                "Capital",
                "Intereses"
            ],

            datasets: [{
                data: [
                    datos.totalCapital,
                    datos.totalIntereses
                ]
            }]
        }
    });
}

document
.getElementById("exportCSV")
.addEventListener(
    "click",
    exportarCSV
);

function exportarCSV() {

    let csv =
        "Mes,Pago,Capital,Interes,Saldo\n";

    datosActuales.forEach(
        fila => {

            csv +=
                `${fila.mes},${fila.pago.toFixed(2)},${fila.capital.toFixed(2)},${fila.interes.toFixed(2)},${fila.saldo.toFixed(2)}\n`;
        }
    );

    const blob =
        new Blob([csv], {
            type: "text/csv"
        });

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download =
        "amortizacion.csv";

    a.click();
}

document
.getElementById("exportPDF")
.addEventListener(
    "click",
    exportarPDF
);

function exportarPDF() {

    const { jsPDF } =
        window.jspdf;

    const doc =
        new jsPDF();

    doc.setFontSize(16);

    doc.text(
        "Tabla de Amortización",
        10,
        15
    );

    let y = 30;

    datosActuales
    .slice(0, 25)
    .forEach(fila => {

        doc.text(
            `${fila.mes} | ${fila.pago.toFixed(2)} | ${fila.capital.toFixed(2)} | ${fila.interes.toFixed(2)} | ${fila.saldo.toFixed(2)}`,
            10,
            y
        );

        y += 7;
    });

    doc.save(
        "amortizacion.pdf"
    );
}
