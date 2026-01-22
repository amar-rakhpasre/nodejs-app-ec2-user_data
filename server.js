const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

/* Serve index.html */
app.use(express.static(__dirname));

app.get('/api/metadata', async (req, res) => {
    try {
        const tokenRes = await axios.put(
            'http://169.254.169.254/latest/api/token',
            null,
            {
                headers: {
                    'X-aws-ec2-metadata-token-ttl-seconds': '21600'
                },
                timeout: 1000
            }
        );

        const token = tokenRes.data;
        const headers = { 'X-aws-ec2-metadata-token': token };

        const instanceId = await axios.get(
            'http://169.254.169.254/latest/meta-data/instance-id',
            { headers }
        );

        const privateIp = await axios.get(
            'http://169.254.169.254/latest/meta-data/local-ipv4',
            { headers }
        );

        const publicIp = await axios.get(
            'http://169.254.169.254/latest/meta-data/public-ipv4',
            { headers }
        );

        res.json({
            instanceId: instanceId.data,
            privateIp: privateIp.data,
            publicIp: publicIp.data
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Failed to fetch EC2 metadata' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

