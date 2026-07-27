import React, { useState } from 'react';

export default function AIInspector() {
  const [selectedSample, setSelectedSample] = useState('ok');
  const [inferenceResult, setInferenceResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const sampleCardSVG = {
    ok: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
      <rect width="300" height="200" fill="#064e3b" rx="12"/>
      <circle cx="90" cy="90" r="35" fill="rgba(255,255,255,0.08)"/>
      <path d="M 40 130 Q 150 80 260 130" stroke="#10b981" stroke-width="4" fill="none"/>
      <rect x="20" y="20" width="140" height="26" fill="#10b981" rx="6"/>
      <text x="30" y="37" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold">CONDITION: PASSED</text>
      <text x="20" y="80" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">PASS - Body & Tires Intact</text>
      <text x="20" y="105" fill="#cbd5e1" font-family="sans-serif" font-size="11">Tire pressure 32psi, lights operational</text>
      <text x="20" y="170" fill="#94a3b8" font-family="sans-serif" font-size="10">Vehicle: TN-38-BZ-1001</text>
    </svg>`,

    issue: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
      <rect width="300" height="200" fill="#7f1d1d" rx="12"/>
      <circle cx="160" cy="90" r="35" fill="rgba(255,255,255,0.08)"/>
      <path d="M 40 130 Q 150 160 260 130" stroke="#ef4444" stroke-width="4" fill="none"/>
      <rect x="20" y="20" width="160" height="26" fill="#ef4444" rx="6"/>
      <text x="30" y="37" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold">DEFECT DETECTED: ISSUE</text>
      <text x="20" y="80" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">FAIL - Dent on Bumper</text>
      <text x="20" y="105" fill="#cbd5e1" font-family="sans-serif" font-size="11">Scratch on side panel & low pressure</text>
      <text x="20" y="170" fill="#94a3b8" font-family="sans-serif" font-size="10">Vehicle: TN-38-BZ-2002</text>
    </svg>`,

    low_confidence: `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
      <rect width="300" height="200" fill="#334155" rx="12"/>
      <circle cx="150" cy="100" r="45" fill="rgba(255,255,255,0.05)"/>
      <text x="20" y="70" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">UNRESOLVED BLURRY IMAGE</text>
      <text x="20" y="98" fill="#cbd5e1" font-family="sans-serif" font-size="11">Low lighting / Out of focus image</text>
      <text x="20" y="170" fill="#94a3b8" font-family="sans-serif" font-size="10">Vehicle: UNKNOWN | Blurry Sample</text>
    </svg>`
  };

  const handleRunInference = async () => {
    setIsAnalyzing(true);
    setInferenceResult(null);

    const svgContent = sampleCardSVG[selectedSample];
    const filename = selectedSample === 'low_confidence' ? 'blurry_unknown.svg' : `inspection_${selectedSample}.svg`;

    try {
      const res = await fetch('http://localhost:5000/api/classify-inspection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageContent: svgContent, filename })
      });
      const data = await res.json();
      setInferenceResult(data);
    } catch (err) {
      alert(`Inference failed: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="glass-card" style={{ maxWidth: '840px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', marginBottom: '4px' }}>
          🤖 Task 3: AI Visual Inspection Classifier
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          Evaluates vehicle inspection visual assets. Fine-tuned with train/test object isolation. Enforces confidence thresholding so low-confidence inputs trigger manual review without forced predictions.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Input Panel */}
        <div>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
            SELECT VISUAL INSPECTION SAMPLE:
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            <button
              onClick={() => setSelectedSample('ok')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: selectedSample === 'ok' ? '2px solid var(--success)' : '1px solid var(--border-glass)',
                background: selectedSample === 'ok' ? 'rgba(52, 211, 153, 0.1)' : 'rgba(15, 23, 42, 0.6)',
                color: 'var(--text-main)',
                textAlign: 'left',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '13px'
              }}
            >
              🟢 Sample A: Vehicle Fit for Service (Normal Condition)
            </button>

            <button
              onClick={() => setSelectedSample('issue')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: selectedSample === 'issue' ? '2px solid var(--danger)' : '1px solid var(--border-glass)',
                background: selectedSample === 'issue' ? 'rgba(248, 113, 113, 0.1)' : 'rgba(15, 23, 42, 0.6)',
                color: 'var(--text-main)',
                textAlign: 'left',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '13px'
              }}
            >
              🔴 Sample B: Body Damage / Bumper Defect Flagged
            </button>

            <button
              onClick={() => setSelectedSample('low_confidence')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: selectedSample === 'low_confidence' ? '2px solid var(--warning)' : '1px solid var(--border-glass)',
                background: selectedSample === 'low_confidence' ? 'rgba(251, 191, 36, 0.1)' : 'rgba(15, 23, 42, 0.6)',
                color: 'var(--text-main)',
                textAlign: 'left',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '13px'
              }}
            >
              ⚠️ Sample C: Blurry / Out-of-Focus (Low Confidence Case)
            </button>
          </div>

          <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-glass)', marginBottom: '16px' }}>
            <div dangerouslySetInnerHTML={{ __html: sampleCardSVG[selectedSample] }} />
          </div>

          <button
            onClick={handleRunInference}
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? "Running Visual Inference Model..." : "⚡ Run Visual Classifier"}
          </button>
        </div>

        {/* Output Panel */}
        <div>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
            CLASSIFIER MODEL OUTPUT:
          </label>

          {!inferenceResult && !isAnalyzing && (
            <div style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid var(--border-glass)',
              borderRadius: '12px',
              padding: '32px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '13px'
            }}>
              Click "Run Visual Classifier" to evaluate the selected vehicle inspection sample.
            </div>
          )}

          {isAnalyzing && (
            <div style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid var(--border-glass)',
              borderRadius: '12px',
              padding: '32px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚙️</div>
              <p style={{ color: 'var(--text-main)', fontWeight: '600' }}>Evaluating visual features & confidence score...</p>
            </div>
          )}

          {inferenceResult && !isAnalyzing && (
            <div style={{
              background: 'rgba(15, 23, 42, 0.8)',
              border: `1px solid ${
                !inferenceResult.isForcedPrediction ? 'var(--warning)' :
                inferenceResult.prediction === 'FIT_FOR_SERVICE' ? 'var(--success)' : 'var(--danger)'
              }`,
              borderRadius: '12px',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Model Decision:
                </span>
                <span className={`status-pill ${
                  !inferenceResult.isForcedPrediction ? 'status-pending' :
                  inferenceResult.prediction === 'FIT_FOR_SERVICE' ? 'status-completed' : 'status-cancelled'
                }`}>
                  {inferenceResult.prediction}
                </span>
              </div>

              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', color: '#fff' }}>
                {inferenceResult.label}
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  <span>Confidence Score</span>
                  <span><strong>{Math.round(inferenceResult.confidence * 100)}%</strong></span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.round(inferenceResult.confidence * 100)}%`,
                    height: '100%',
                    background: inferenceResult.confidence >= 0.70 ? 'var(--success)' : 'var(--warning)'
                  }} />
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: '8px', fontSize: '13px' }}>
                <strong>Recommended Action:</strong>
                <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
                  {inferenceResult.recommendedAction}
                </p>
              </div>

              {!inferenceResult.isForcedPrediction && (
                <div className="alert-box alert-warning" style={{ marginTop: '14px', marginBottom: '0' }}>
                  ⚠️ <strong>Logic Rule Enforced:</strong> Confidence &lt; 70%. Model generated NO forced prediction to prevent false approvals.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
