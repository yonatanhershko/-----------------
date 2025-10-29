function normalCDF(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
}

function normalPDF(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function calculate() {
    const S = parseFloat(document.getElementById('spotPrice').value);
    const K = parseFloat(document.getElementById('strikePrice').value);
    const T = parseFloat(document.getElementById('timeToExpiry').value);
    const sigma = parseFloat(document.getElementById('volatility').value) / 100;
    const r = parseFloat(document.getElementById('riskFreeRate').value) / 100;
    const type = document.getElementById('optionType').value;
    
    let steps = '<h3>שלבי החישוב המפורטים</h3>';
    
    steps += '<div class="step">';
    steps += '<div class="step-title">שלב 1: חישוב d₁</div>';
    steps += '<div class="formula">d₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T)</div>';
    
    const lnSK = Math.log(S / K);
    const sigmaSq = sigma * sigma;
    const sqrtT = Math.sqrt(T);
    const d1 = (lnSK + (r + sigmaSq / 2) * T) / (sigma * sqrtT);
    
    steps += `<div>ln(${S}/${K}) = ${lnSK.toFixed(6)}</div>`;
    steps += `<div>σ² = ${sigma.toFixed(4)}² = ${sigmaSq.toFixed(6)}</div>`;
    steps += `<div>√T = √${T} = ${sqrtT.toFixed(6)}</div>`;
    steps += `<div><strong>d₁ = ${d1.toFixed(6)}</strong></div>`;
    steps += '</div>';
    
    steps += '<div class="step">';
    steps += '<div class="step-title">שלב 2: חישוב d₂</div>';
    steps += '<div class="formula">d₂ = d₁ - σ√T</div>';
    const d2 = d1 - sigma * sqrtT;
    steps += `<div>d₂ = ${d1.toFixed(6)} - ${sigma.toFixed(4)} × ${sqrtT.toFixed(6)}</div>`;
    steps += `<div><strong>d₂ = ${d2.toFixed(6)}</strong></div>`;
    steps += '</div>';
    
    steps += '<div class="step">';
    steps += '<div class="step-title">שלב 3: חישוב N(d₁) ו-N(d₂)</div>';
    const Nd1 = normalCDF(d1);
    const Nd2 = normalCDF(d2);
    steps += `<div>N(d₁) = N(${d1.toFixed(6)}) = ${Nd1.toFixed(6)}</div>`;
    steps += `<div>N(d₂) = N(${d2.toFixed(6)}) = ${Nd2.toFixed(6)}</div>`;
    steps += '<div style="margin-top: 10px; color: #666;">N(x) היא פונקציית ההתפלגות המצטברת הנורמלית</div>';
    steps += '</div>';
    
    let price, delta, gamma, theta, vega;
    
    if (type === 'call') {
        steps += '<div class="step">';
        steps += '<div class="step-title">שלב 4: חישוב מחיר Call Option</div>';
        steps += '<div class="formula">C = S₀N(d₁) - Ke⁻ʳᵀN(d₂)</div>';
        
        const discountFactor = Math.exp(-r * T);
        price = S * Nd1 - K * discountFactor * Nd2;
        
        steps += `<div>e⁻ʳᵀ = e⁻⁽${r.toFixed(4)}×${T}⁾ = ${discountFactor.toFixed(6)}</div>`;
        steps += `<div>C = ${S} × ${Nd1.toFixed(6)} - ${K} × ${discountFactor.toFixed(6)} × ${Nd2.toFixed(6)}</div>`;
        steps += `<div><strong>מחיר Call = ₪${price.toFixed(4)}</strong></div>`;
        steps += '</div>';
        
        delta = Nd1;
        
    } else {
        steps += '<div class="step">';
        steps += '<div class="step-title">שלב 4: חישוב מחיר Put Option</div>';
        steps += '<div class="formula">P = Ke⁻ʳᵀN(-d₂) - S₀N(-d₁)</div>';
        
        const discountFactor = Math.exp(-r * T);
        price = K * discountFactor * normalCDF(-d2) - S * normalCDF(-d1);
        
        steps += `<div>e⁻ʳᵀ = e⁻⁽${r.toFixed(4)}×${T}⁾ = ${discountFactor.toFixed(6)}</div>`;
        steps += `<div>N(-d₁) = ${normalCDF(-d1).toFixed(6)}</div>`;
        steps += `<div>N(-d₂) = ${normalCDF(-d2).toFixed(6)}</div>`;
        steps += `<div>P = ${K} × ${discountFactor.toFixed(6)} × ${normalCDF(-d2).toFixed(6)} - ${S} × ${normalCDF(-d1).toFixed(6)}</div>`;
        steps += `<div><strong>מחיר Put = ₪${price.toFixed(4)}</strong></div>`;
        steps += '</div>';
        
        delta = normalCDF(-d1) - 1;
    }
    
    const nd1 = normalPDF(d1);
    gamma = nd1 / (S * sigma * sqrtT);
    theta = (type === 'call') ? 
        (-(S * nd1 * sigma) / (2 * sqrtT) - r * K * Math.exp(-r * T) * Nd2) / 365 :
        (-(S * nd1 * sigma) / (2 * sqrtT) + r * K * Math.exp(-r * T) * normalCDF(-d2)) / 365;
    vega = (S * nd1 * sqrtT) / 100;
    
    steps += '<div class="step">';
    steps += '<div class="step-title">שלב 5: חישוב Greeks</div>';
    steps += `<div><strong>Delta (Δ):</strong> ${delta.toFixed(6)} - שינוי במחיר האופציה לשינוי של ₪1 במחיר הנכס</div>`;
    steps += `<div><strong>Gamma (Γ):</strong> ${gamma.toFixed(6)} - קצב השינוי של Delta</div>`;
    steps += `<div><strong>Theta (Θ):</strong> ${theta.toFixed(6)} - שחיקת ערך האופציה ליום</div>`;
    steps += `<div><strong>Vega (ν):</strong> ${vega.toFixed(6)} - רגישות לשינוי של 1% בתנודתיות</div>`;
    steps += '</div>';
    
    document.getElementById('optionPrice').textContent = `₪${price.toFixed(4)}`;
    document.getElementById('delta').textContent = delta.toFixed(4);
    document.getElementById('gamma').textContent = gamma.toFixed(4);
    document.getElementById('theta').textContent = theta.toFixed(4);
    document.getElementById('vega').textContent = vega.toFixed(4);
    document.getElementById('steps').innerHTML = steps;
    
    document.getElementById('results').classList.add('show');
    document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}