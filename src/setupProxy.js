const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/oauth',
    createProxyMiddleware({
      target: 'https://ngw.devices.sberbank.ru:9443',
      changeOrigin: true,
      secure: false,
    })
  );

  app.use(
    '/gigachat-api',
    createProxyMiddleware({
      target: 'https://gigachat.devices.sberbank.ru',
      changeOrigin: true,
      secure: false,
    })
  );
};