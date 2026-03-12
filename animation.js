let animationId = null;
let isAnimating = false;

function clipValue(input) {
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);

    if (input.value !== "") {
      input.value = Math.min(max, Math.max(min, input.value));
    } else {
      input.value = min;
    }

    if (isAnimating) stopAnimation();
    drawAll();
}

function drawAll(){
    const canvas = document.getElementById("myCanvas");
    const ctx = canvas.getContext("2d");
    
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    drawAxis(ctx, width, height);
    drawText(ctx, width, height);
    drawRays(ctx, width, height);
}

function drawAxis(ctx, width, height) {
    ctx.fillStyle ="rgb(206, 196, 184)"; 
    ctx.fillRect(0, 0, width, height / 2);

    ctx.fillStyle ="rgb(158, 152, 144)";
    ctx.fillRect(0, height / 2, width, height / 2);

    ctx.strokeStyle ="rgb(117, 98, 72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    ctx.strokeStyle ="rgb(255, 255, 255)";
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawText(ctx, width, height) {

    ctx.fillStyle = "rgb(80, 69, 53)";
    ctx.font = "16px Courier";
    ctx.textAlign = "Left";

    const n1 = parseFloat(document.getElementById("n1").value);
    const n2 = parseFloat(document.getElementById("n2").value);

    let text = "";

    if (n1 === 1.00) text = " (Próżnia)";
    else if (n1 === 1.33) text = " (Woda)";
    else if (n1 === 1.52) text = " (Szkło)";
    else text = "";
    ctx.fillText("Ośrodek n1" + text, 10, height / 2 - 10);

    if (n2 === 1.00) text = " (Próżnia)";
    else if (n2 === 1.33) text = " (Woda)";
    else if (n2 === 1.52) text = " (Szkło)";
    else text = "";
    ctx.fillText("Ośrodek n2" + text, 10, height / 2 + 20);

    ctx.fillText("Normalna", width / 2 + 10, 20);
}

function drawRays(ctx, width, height) {
    const angle = parseInt(document.getElementById("katPadania").value, 10);
    const radians =  angle * (Math.PI / 180);

    const n1 = parseFloat(document.getElementById("n1").value);
    const n2 = parseFloat(document.getElementById("n2").value);
    const radians2 = Math.asin((n1 / n2) * Math.sin(radians));

    drawLine(ctx,
        width / 2 - (width * 2) * Math.sin(radians),
        height / 2 - (height * 2) * Math.cos(radians),
        width / 2, height / 2, "rgb(136, 28, 28)");

    drawLine(ctx, width / 2, height / 2,
        width / 2 + (width * 2) * Math.sin(radians),
        height / 2 - (height * 2) * Math.cos(radians),
        "rgb(28, 136, 28)");

    drawLine(ctx, width / 2, height / 2,
        width / 2 + (width * 2) * Math.sin(radians2),
        height / 2 + (height * 2) * Math.cos(radians2),
        "rgba(28, 57, 136, 0.5)");

}

function drawLine(ctx, xStart, yStart, xEnd, yEnd, color){
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart);
    ctx.lineTo(xEnd, yEnd);
    ctx.stroke();
}

function animateArrows() {
    const canvas = document.getElementById("myCanvas");
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    const angle = parseInt(document.getElementById("katPadania").value, 10);
    const radians = angle * (Math.PI / 180);

    const n1 = parseFloat(document.getElementById("n1").value);
    const n2 = parseFloat(document.getElementById("n2").value);
    const radians2 = Math.asin((n1 / n2) * Math.sin(radians));

    if (isAnimating) {
        stopAnimation();
    }
    
    let progress = 0;
    let direction = "red";

    const redLineX = width / 2 - (width * 2) * Math.sin(radians);
    const redLineY = height / 2 - (height * 2) * Math.cos(radians);

    function animate() {
        drawAll();

        if (direction === "red") {
            let arrowX = redLineX + (width * progress) * Math.sin(radians);
            while(arrowX < 0){
                progress += 0.01;
                arrowX = redLineX + (width * progress) * Math.sin(radians);
            }

            let arrowY = redLineY + (height * progress) * Math.cos(radians);
            while(arrowY < 0){
                progress += 0.01;
                arrowY = redLineY + (height * progress) * Math.cos(radians);
            }

            drawArrow(ctx, arrowX, arrowY, "rgb(136, 28, 28)");
            progress += 0.01;

            if (arrowX >= width/2 || arrowY >= height/2) {
                direction = "split";
                progress = 0;
            }
        } else {
            const arrow1X = width / 2 + (width * progress) * Math.sin(radians);
            const arrow1Y = height / 2 - (height * progress) * Math.cos(radians);
            const arrow2X = width / 2 + (width * progress) * Math.sin(radians2);
            const arrow2Y = height / 2 + (height * progress) * Math.cos(radians2);

            drawArrow(ctx, arrow1X, arrow1Y, "rgb(28, 136, 28)");
            drawArrow(ctx, arrow2X, arrow2Y, "rgba(28, 57, 136, 0.5)");
            progress += 0.01;

            if (progress >= 1) {
                stopAnimation();
                return;
            }
        }
      
        animationId = requestAnimationFrame(animate);
    }
      
    isAnimating = true;
    animationId = requestAnimationFrame(animate);
}

function stopAnimation() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
        isAnimating = false;
    }
}


function drawArrow(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
}

drawAll();
document.getElementById("startAnimationButton").addEventListener("click", () => {
    animateArrows();
});