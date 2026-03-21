const https = require('https');

const options = { headers: { 'User-Agent': 'Node.js' } };
https.get('https://api.github.com/repos/baevitto-arch/segora/deployments', options, (res) => {
    let data = '';
    res.on('data', c => data += c);
    res.on('end', () => {
        try {
            const deps = JSON.parse(data);
            if (deps.length > 0) {
                https.get(deps[0].statuses_url, options, (res2) => {
                    let sData = '';
                    res2.on('data', c => sData += c);
                    res2.on('end', () => {
                        const status = JSON.parse(sData);
                        if (status.length > 0 && status[0].environment_url) {
                            const url = status[0].environment_url;
                            console.log("URL DITEMUKAN:", url);
                            https.get(url + '/api/health', (health) => {
                                console.log("HEALTH HTTP CODE:", health.statusCode);
                                let hData = '';
                                health.on('data', c => hData += c);
                                health.on('end', () => console.log("DATA HEALTH:", hData));
                            }).on('error', e => console.error("Ping Error:", e.message));
                        } else {
                            console.log("Status URL Not Found");
                        }
                    });
                });
            }
        } catch (e) { }
    });
});
