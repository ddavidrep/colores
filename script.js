"use strict";


/* =========================================
              CONFIGURACIÓN GENERAL
========================================= */

const TOTAL_COLORS = 5;


/* =========================================
              REFERENCIAS DEL DOM
========================================= */

const paletteGrid =
    document.querySelector("#paletteGrid");

const generateButton =
    document.querySelector("#generateButton");

const harmonySelect =
    document.querySelector("#harmonySelect");

const exportCssButton =
    document.querySelector("#exportCssButton");

const downloadImageButton =
    document.querySelector("#downloadImageButton");

const cssModal =
    document.querySelector("#cssModal");

const cssOutput =
    document.querySelector("#cssOutput");

const copyCssButton =
    document.querySelector("#copyCssButton");

const toast =
    document.querySelector("#toast");

const toastTitle =
    document.querySelector("#toastTitle");

const toastMessage =
    document.querySelector("#toastMessage");


/* =========================================
            ESTADO DE LA APLICACIÓN
========================================= */

let palette = [];

let toastTimeout = null;


/* =========================================
               UTILIDADES DE COLOR
========================================= */

/*
Genera un número aleatorio entre dos valores.
*/

function randomBetween(min, max) {
    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;
}


/*
Normaliza un ángulo para que siempre quede
entre 0 y 359 grados.
*/

function normalizeHue(hue) {
    return ((hue % 360) + 360) % 360;
}


/*
Convierte HSL a RGB.
*/

function hslToRgb(hue, saturation, lightness) {
    const h = normalizeHue(hue) / 360;
    const s = saturation / 100;
    const l = lightness / 100;

    if (s === 0) {
        const gray = Math.round(l * 255);

        return {
            r: gray,
            g: gray,
            b: gray
        };
    }

    const hueToRgb = (p, q, t) => {
        let normalizedT = t;

        if (normalizedT < 0) {
            normalizedT += 1;
        }

        if (normalizedT > 1) {
            normalizedT -= 1;
        }

        if (normalizedT < 1 / 6) {
            return p + (q - p) * 6 * normalizedT;
        }

        if (normalizedT < 1 / 2) {
            return q;
        }

        if (normalizedT < 2 / 3) {
            return p + (q - p) * (2 / 3 - normalizedT) * 6;
        }

        return p;
    };

    const q =
        l < 0.5
            ? l * (1 + s)
            : l + s - l * s;

    const p = 2 * l - q;

    return {
        r: Math.round(
            hueToRgb(p, q, h + 1 / 3) * 255
        ),

        g: Math.round(
            hueToRgb(p, q, h) * 255
        ),

        b: Math.round(
            hueToRgb(p, q, h - 1 / 3) * 255
        )
    };
}


/*
Convierte un número RGB a dos dígitos HEX.
*/

function componentToHex(component) {
    return component
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
}


/*
Convierte un objeto RGB en código HEX.
*/

function rgbToHex({ r, g, b }) {
    return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`;
}


/*
Crea un objeto de color completo.
*/

function createColor(hue, saturation, lightness) {
    const rgb =
        hslToRgb(
            hue,
            saturation,
            lightness
        );

    return {
        hue: normalizeHue(hue),
        saturation,
        lightness,
        rgb,
        hex: rgbToHex(rgb),
        locked: false
    };
}


/*
Calcula si un fondo necesita texto oscuro o claro.
*/

function getContrastText({ r, g, b }) {
    const luminance =
        (
            0.299 * r +
            0.587 * g +
            0.114 * b
        ) / 255;

    return luminance > 0.59
        ? "#101014"
        : "#FFFFFF";
}


/* =========================================
           GENERADORES DE ARMONÍAS
========================================= */

/*
Cada función devuelve cinco colores armónicos.
*/

function generateRandomPalette() {
    return Array.from(
        { length: TOTAL_COLORS },
        () => {
            return createColor(
                randomBetween(0, 359),
                randomBetween(58, 88),
                randomBetween(42, 68)
            );
        }
    );
}


function generateAnalogousPalette() {
    const baseHue =
        randomBetween(0, 359);

    const offsets =
        [-52, -26, 0, 26, 52];

    return offsets.map((offset, index) => {
        return createColor(
            baseHue + offset,
            randomBetween(62, 86),
            48 + index * 3
        );
    });
}


function generateComplementaryPalette() {
    const baseHue =
        randomBetween(0, 359);

    const complementaryHue =
        baseHue + 180;

    return [
        createColor(
            baseHue - 18,
            72,
            50
        ),

        createColor(
            baseHue,
            82,
            58
        ),

        createColor(
            baseHue + 20,
            65,
            67
        ),

        createColor(
            complementaryHue - 15,
            76,
            50
        ),

        createColor(
            complementaryHue + 15,
            84,
            62
        )
    ];
}


function generateTriadicPalette() {
    const baseHue =
        randomBetween(0, 359);

    const hues = [
        baseHue,
        baseHue + 120,
        baseHue + 240,
        baseHue + 30,
        baseHue + 150
    ];

    return hues.map((hue, index) => {
        return createColor(
            hue,
            randomBetween(66, 88),
            index % 2 === 0
                ? 54
                : 64
        );
    });
}


function generateMonochromaticPalette() {
    const baseHue =
        randomBetween(0, 359);

    const values = [
        {
            saturation: 82,
            lightness: 28
        },
        {
            saturation: 78,
            lightness: 39
        },
        {
            saturation: 74,
            lightness: 50
        },
        {
            saturation: 70,
            lightness: 62
        },
        {
            saturation: 66,
            lightness: 74
        }
    ];

    return values.map((value) => {
        return createColor(
            baseHue,
            value.saturation,
            value.lightness
        );
    });
}


function generateSplitComplementaryPalette() {
    const baseHue =
        randomBetween(0, 359);

    const hues = [
        baseHue,
        baseHue + 150,
        baseHue + 210,
        baseHue + 20,
        baseHue - 20
    ];

    return hues.map((hue, index) => {
        return createColor(
            hue,
            randomBetween(68, 88),
            index === 0
                ? 54
                : randomBetween(48, 66)
        );
    });
}


/*
Selecciona el generador correcto.
*/

function generateHarmony(harmony) {
    switch (harmony) {
        case "analogous":
            return generateAnalogousPalette();

        case "complementary":
            return generateComplementaryPalette();

        case "triadic":
            return generateTriadicPalette();

        case "monochromatic":
            return generateMonochromaticPalette();

        case "split":
            return generateSplitComplementaryPalette();

        default:
            return generateRandomPalette();
    }
}


/* =========================================
                GENERAR PALETA
========================================= */

function generatePalette() {
    const harmony =
        harmonySelect.value;

    const generatedColors =
        generateHarmony(harmony);

    palette = palette.map(
        (currentColor, index) => {
            if (currentColor.locked) {
                return currentColor;
            }

            return {
                ...generatedColors[index],
                locked: false
            };
        }
    );

    /*
    En la primera carga aún no existen colores.
    */

    if (!palette.length) {
        palette = generatedColors;
    }

    renderPalette(true);
}


/* =========================================
              RENDER DE LA PALETA
========================================= */

function renderPalette(animate = false) {
    paletteGrid.innerHTML = "";

    palette.forEach((color, index) => {
        const colorBar =
            createColorBar(
                color,
                index,
                animate
            );

        paletteGrid.append(colorBar);
    });
}


/*
Crea una barra completa.
*/

function createColorBar(color, index, animate) {
    const colorBar =
        document.createElement("article");

    const textColor =
        getContrastText(color.rgb);

    colorBar.className =
        `color-bar${animate ? " is-changing" : ""}`;

    colorBar.style.backgroundColor =
        color.hex;

    colorBar.style.color =
        textColor;

    colorBar.style.setProperty(
        "--lock-icon-color",
        color.hex
    );

    colorBar.dataset.index =
        String(index);

    colorBar.innerHTML = `
        <div class="color-bar-top">

            <button
                type="button"
                class="lock-button ${color.locked ? "is-locked" : ""}"
                data-lock-index="${index}"
                aria-label="${color.locked ? "Desbloquear" : "Bloquear"} color ${color.hex}"
                title="${color.locked ? "Desbloquear color" : "Bloquear color"}"
            >
                <i class="fa-solid ${color.locked ? "fa-lock" : "fa-lock-open"}"></i>
            </button>

        </div>

        <div class="color-bar-content">

            <span class="color-position">
                Color ${String(index + 1).padStart(2, "0")}
            </span>

            <button
                type="button"
                class="color-hex"
                data-copy-value="${color.hex}"
                aria-label="Copiar color ${color.hex}"
            >
                ${color.hex}
            </button>

            <button
                type="button"
                class="color-rgb"
                data-copy-value="rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})"
                aria-label="Copiar código RGB"
            >
                RGB(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})
            </button>

            <span class="copy-hint">

                <i class="fa-regular fa-copy"></i>

                Clic para copiar

            </span>

        </div>
    `;

    return colorBar;
}


/* =========================================
                 BLOQUEAR COLOR
========================================= */

paletteGrid.addEventListener(
    "click",
    (event) => {
        const lockButton =
            event.target.closest("[data-lock-index]");

        if (lockButton) {
            event.stopPropagation();

            const index =
                Number(lockButton.dataset.lockIndex);

            toggleColorLock(index);

            return;
        }

        const copyElement =
            event.target.closest("[data-copy-value]");

        if (copyElement) {
            event.stopPropagation();

            copyToClipboard(
                copyElement.dataset.copyValue
            );

            return;
        }

        const colorBar =
            event.target.closest(".color-bar");

        if (!colorBar) {
            return;
        }

        const index =
            Number(colorBar.dataset.index);

        copyToClipboard(
            palette[index].hex
        );
    }
);


function toggleColorLock(index) {
    palette[index].locked =
        !palette[index].locked;

    renderPalette();

    showToast(
        palette[index].locked
            ? "Color bloqueado"
            : "Color desbloqueado",

        palette[index].locked
            ? `${palette[index].hex} permanecerá fijo.`
            : `${palette[index].hex} volverá a cambiar.`
    );
}


/* =========================================
              COPIAR AL PORTAPAPELES
========================================= */

async function copyToClipboard(value) {
    try {
        await navigator.clipboard.writeText(value);

        showToast(
            "¡Copiado!",
            `${value} está en tu portapapeles.`
        );
    } catch (error) {
        /*
        Método alternativo para navegadores antiguos.
        */

        const textarea =
            document.createElement("textarea");

        textarea.value = value;

        document.body.append(textarea);

        textarea.select();

        document.execCommand("copy");

        textarea.remove();

        showToast(
            "¡Copiado!",
            `${value} está en tu portapapeles.`
        );
    }
}


/* =========================================
                     TOAST
========================================= */

function showToast(title, message) {
    toastTitle.textContent = title;
    toastMessage.textContent = message;

    toast.classList.add("is-visible");

    window.clearTimeout(toastTimeout);

    toastTimeout = window.setTimeout(
        () => {
            toast.classList.remove(
                "is-visible"
            );
        },
        2500
    );
}


/* =========================================
                 EXPORTAR CSS
========================================= */

function createCssVariables() {
    const lines = palette.map(
        (color, index) => {
            return `    --color-${index + 1}: ${color.hex};`;
        }
    );

    return `:root {
${lines.join("\n")}
}`;
}


exportCssButton.addEventListener(
    "click",
    () => {
        cssOutput.textContent =
            createCssVariables();

        cssModal.classList.add(
            "is-open"
        );

        cssModal.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add(
            "modal-open"
        );
    }
);


copyCssButton.addEventListener(
    "click",
    () => {
        copyToClipboard(
            createCssVariables()
        );
    }
);


/* =========================================
                 CERRAR MODAL
========================================= */

document
    .querySelectorAll("[data-close-modal]")
    .forEach((element) => {
        element.addEventListener(
            "click",
            closeCssModal
        );
    });


function closeCssModal() {
    cssModal.classList.remove(
        "is-open"
    );

    cssModal.setAttribute(
        "aria-hidden",
        "true"
    );

    document.body.classList.remove(
        "modal-open"
    );
}


/* =========================================
              EXPORTAR COMO IMAGEN
========================================= */

downloadImageButton.addEventListener(
    "click",
    downloadPaletteImage
);


function downloadPaletteImage() {
    const canvas =
        document.createElement("canvas");

    const context =
        canvas.getContext("2d");

    if (!context) {
        showToast(
            "Error",
            "Tu navegador no permite exportar esta imagen."
        );

        return;
    }

    const width = 1600;
    const height = 900;
    const barWidth = width / TOTAL_COLORS;

    canvas.width = width;
    canvas.height = height;

    /*
    Fondo general.
    */

    context.fillStyle = "#09090F";
    context.fillRect(
        0,
        0,
        width,
        height
    );

    /*
    Dibujar cada color.
    */

    palette.forEach((color, index) => {
        const x =
            index * barWidth;

        context.fillStyle =
            color.hex;

        context.fillRect(
            x,
            0,
            barWidth,
            height
        );

        const textColor =
            getContrastText(color.rgb);

        context.fillStyle =
            textColor;

        context.font =
            "bold 46px Arial";

        context.fillText(
            color.hex,
            x + 32,
            height - 82
        );

        context.font =
            "bold 21px Arial";

        context.fillText(
            `RGB(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`,
            x + 32,
            height - 42
        );
    });

    /*
    Descargar PNG.
    */

    const downloadLink =
        document.createElement("a");

    downloadLink.download =
        "neon-palette.png";

    downloadLink.href =
        canvas.toDataURL("image/png");

    downloadLink.click();

    showToast(
        "Imagen creada",
        "Tu paleta fue descargada como PNG."
    );
}


/* =========================================
                EVENTOS GENERALES
========================================= */

generateButton.addEventListener(
    "click",
    generatePalette
);


harmonySelect.addEventListener(
    "change",
    generatePalette
);


/*
Generar con barra espaciadora.
No se ejecuta si el usuario está usando
un select, botón, input o textarea.
*/

document.addEventListener(
    "keydown",
    (event) => {
        const activeTag =
            document.activeElement?.tagName;

        const blockedTags = [
            "INPUT",
            "TEXTAREA",
            "SELECT",
            "BUTTON"
        ];

        if (
            event.code === "Space" &&
            !blockedTags.includes(activeTag)
        ) {
            event.preventDefault();

            generatePalette();
        }

        if (
            event.key === "Escape" &&
            cssModal.classList.contains(
                "is-open"
            )
        ) {
            closeCssModal();
        }
    }
);

/* =========================================
              BOTONES DEL FOOTER
========================================= */

const footerGenerateButton =
    document.querySelector("#footerGenerateButton");

const footerExportButton =
    document.querySelector("#footerExportButton");


footerGenerateButton.addEventListener(
    "click",
    (event) => {
        event.preventDefault();

        generatePalette();

        document
            .querySelector(".palette-section")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }
);


footerExportButton.addEventListener(
    "click",
    () => {
        exportCssButton.click();
    }
);


/* =========================================
                 INICIALIZACIÓN
========================================= */

palette =
    generateHarmony("random");

renderPalette(true);