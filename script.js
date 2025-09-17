(async () => {
	const proxyUrl = "/api/proxy?url=https://example.com";

	const res = await fetch(proxyUrl);
	const htmlText = await res.text();

	const parser = new DOMParser();
	const doc = parser.parseFromString(htmlText, "text/html");

	// Inject styles
	doc.querySelectorAll("link[rel='stylesheet'], style").forEach(styleEl => {
    	document.head.appendChild(styleEl.cloneNode(true));
  	});

	// Inject scripts
	doc.querySelectorAll("script").forEach(script => {
		const newScript = document.createElement("script");
		if (script.src)
		{
			newScript.src = script.src;
		}
		else
		{
			newScript.textContent = script.textContent;
		}
		document.body.appendChild(newScript);
  	});

	// Inject body HTML
	document.getElementById("external-content").innerHTML = doc.body.innerHTML;
})();