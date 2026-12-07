"use client";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#fcfcfe",
          color: "#0b1220",
          fontFamily:
            'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          padding: "24px",
        }}
      >
        <main
          style={{
            maxWidth: "520px",
            width: "100%",
            textAlign: "center",
          }}
        >
          <title>Terjadi Kendala | DPM FMIPA</title>
          <p
            style={{
              display: "inline-block",
              margin: 0,
              padding: "6px 14px",
              borderRadius: "999px",
              backgroundColor: "#fde7e5",
              color: "#c5221f",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Terjadi kendala
          </p>
          <h1
            style={{
              margin: "16px 0 0",
              fontSize: "28px",
              lineHeight: 1.2,
              fontWeight: 600,
            }}
          >
            Layanan sedang mengalami gangguan
          </h1>
          <p
            style={{
              margin: "12px 0 0",
              color: "#5a6475",
              fontSize: "16px",
              lineHeight: 1.55,
            }}
          >
            Muat ulang halaman ini untuk mencoba kembali.
          </p>
          <div style={{ marginTop: "24px" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                minHeight: "48px",
                padding: "0 24px",
                borderRadius: "999px",
                border: "none",
                backgroundColor: "#1257e3",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Coba lagi
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
