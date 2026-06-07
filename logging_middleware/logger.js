function requestLogger(req, res, next) {
    const startTime = Date.now();
    
    // Once request processing is finished, log details
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`
        );
    });

    next();
}

module.exports = requestLogger;
