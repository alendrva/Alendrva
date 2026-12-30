const https = require("https");

exports.handler = function(event, context, callback) {
  const msg = event.body || "Novi zahtev za drva!";
  const host = "ntfy" + "." + "sh";
  const req = https.request({
    hostname: host,
    path: "/alendrva1107",
    method: "POST"
  }, () => callback(null, { statusCode: 200, body: "OK" }));
  req.on("error", err => callback(null, { statusCode: 500, body: err.message }));
  req.write(msg);
  req.end();
};
