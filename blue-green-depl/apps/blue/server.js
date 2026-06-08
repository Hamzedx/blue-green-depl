const express = require("express");
const axios = require("axios");
const app = express();
const PORT = process.env.PORT || 3000;

const DEPLOYMENT_NAME = "BLUE";
const DEPLOYMENT_COLOR = "#2196F3";

// Fetch EC2 metadata
async function getEC2Metadata() {
  try {
    const metadata = {};
    const endpoints = {
      "instance-id": "http://169.254.169.254/latest/meta-data/instance-id",
      "availability-zone":
        "http://169.254.169.254/latest/meta-data/placement/availability-zone",
      "private-ip": "http://169.254.169.254/latest/meta-data/local-ipv4",
      "ami-id": "http://169.254.169.254/latest/meta-data/ami-id",
      "instance-type": "http://169.254.169.254/latest/meta-data/instance-type",
      "public-ip": "http://169.254.169.254/latest/meta-data/public-ipv4",
    };

    for (const [key, url] of Object.entries(endpoints)) {
      try {
        const response = await axios.get(url, { timeout: 1000 });
        metadata[key] = response.data;
      } catch (e) {
        metadata[key] = "N/A";
      }
    }
    return metadata;
  } catch (error) {
    return {
      "instance-id": "Not running on EC2",
      "availability-zone": "N/A",
      "private-ip": "N/A",
      "ami-id": "N/A",
      "instance-type": "N/A",
      "public-ip": "N/A",
    };
  }
}

app.get("/", async (req, res) => {
  const metadata = await getEC2Metadata();
  const timestamp = new Date().toISOString();

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${DEPLOYMENT_NAME} Deployment</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background: linear-gradient(135deg, ${DEPLOYMENT_COLOR}33 0%, ${DEPLOYMENT_COLOR}11 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
          max-width: 600px;
          width: 100%;
          overflow: hidden;
        }
        .header {
          background: ${DEPLOYMENT_COLOR};
          color: white;
          padding: 40px 30px;
          text-align: center;
        }
        .header h1 {
          font-size: 48px;
          font-weight: 700;
          letter-spacing: 2px;
          margin-bottom: 10px;
        }
        .header p {
          font-size: 16px;
          opacity: 0.95;
        }
        .status-badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.3);
          padding: 8px 16px;
          border-radius: 20px;
          margin-top: 15px;
          font-size: 14px;
          font-weight: 600;
        }
        .content {
          padding: 30px;
        }
        .section {
          margin-bottom: 30px;
        }
        .section:last-child {
          margin-bottom: 0;
        }
        .section h2 {
          color: ${DEPLOYMENT_COLOR};
          font-size: 18px;
          margin-bottom: 15px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          border-bottom: 2px solid ${DEPLOYMENT_COLOR};
          padding-bottom: 10px;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .stat-item {
          background: #f5f5f5;
          padding: 15px;
          border-radius: 8px;
          border-left: 4px solid ${DEPLOYMENT_COLOR};
        }
        .stat-label {
          font-size: 12px;
          color: #666;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 5px;
        }
        .stat-value {
          font-size: 16px;
          color: #333;
          font-weight: 500;
          word-break: break-all;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        }
        .timestamp {
          text-align: center;
          color: #999;
          font-size: 12px;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #eee;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${DEPLOYMENT_NAME}</h1>
          <p>Deployment Version</p>
          <div class="status-badge">✓ Active & Running</div>
        </div>
        <div class="content">
          <div class="section">
            <h2>🖥️ EC2 Instance Details</h2>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-label">Instance ID</div>
                <div class="stat-value">${metadata["instance-id"]}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Instance Type</div>
                <div class="stat-value">${metadata["instance-type"]}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Availability Zone</div>
                <div class="stat-value">${metadata["availability-zone"]}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">AMI ID</div>
                <div class="stat-value">${metadata["ami-id"]}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Private IP</div>
                <div class="stat-value">${metadata["private-ip"]}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Public IP</div>
                <div class="stat-value">${metadata["public-ip"]}</div>
              </div>
            </div>
          </div>
          <div class="section">
            <h2>⏱️ Deployment Info</h2>
            <div class="stat-item" style="grid-column: 1 / -1;">
              <div class="stat-label">Last Updated</div>
              <div class="stat-value">${timestamp}</div>
            </div>
          </div>
          <div class="timestamp">
            Page rendered at ${new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

app.listen(PORT, () => {
  console.log(`🔵 ${DEPLOYMENT_NAME} deployment running on port ${PORT}`);
});
