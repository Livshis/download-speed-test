const url = process.argv.slice(2).find(isValidUrl);
const requestCount = 10;

function isValidUrl(url) {
    try {
        const parsedUrl = new URL(url);

        return parsedUrl.protocol === 'https:' ||
                parsedUrl.protocol === 'http:';

    } catch (error) {
        return false;
    }
}

if (!url) {
    console.error('Корректный URL не найден');
    process.exit(1);
}


async function download(url) {
    const start = performance.now();
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }

    const data = await response.arrayBuffer();
    const end = performance.now();

    const duration = end - start;

    return {
        bytes: data.byteLength,
        duration
    };
}

async function main(url) {
    const resultsArr = [];
    for (let i = 0; i < requestCount; i++) {
        const result = await download(url);

        resultsArr.push(result);
    }

    return calculateStats(resultsArr);
}

function calculateStats(results) {
    const totalBytes = results.reduce((acc, item) => {
        return acc + item.bytes;
    }, 0);

    const totalDuration = results.reduce((acc, item) => {
        return acc + item.duration;
    }, 0);

    const averageDuration = totalDuration / results.length;
    const downloadSpeed = (totalBytes / 1000000) / (totalDuration / 1000);

    return {
        averageDuration,
        totalBytes,
        downloadSpeed
    };
}

function printStats(data) {
    console.log(`Requests: ${requestCount}`);
    console.log(`Average request time: ${data.averageDuration.toFixed(2)} ms`);
    console.log(`Total downloaded: ${(data.totalBytes / 1000000).toFixed(2)} MB`);
    console.log(`Download speed: ${data.downloadSpeed.toFixed(2)} MB/s`);
}

main(url)
    .then((data) => {
        printStats(data);
    })
    .catch((e) => {
        console.error(e.message);
        process.exitCode = 1;
    });
