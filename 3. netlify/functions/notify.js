exports.handler = async function(event) {
  const msg = event.body || "Novi zahtev za drva!";
  const url = "https://" + "ntfy" + ".sh/alendrva1107";
  await fetch(url, {
    method: "POST",
    headers: { "Title": "Alen Drva - Novi zahtev", "Priority": "high" },
    body: msg
  });
  return { statusCode: 200, body: "OK" };
};

