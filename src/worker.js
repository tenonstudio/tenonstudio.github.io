const NOT_FOUND = '/404.html';

async function fetchAsset(env, request, url) {
  return env.ASSETS.fetch(new Request(url, request));
}

async function notFound(env, request, url) {
  const response = await fetchAsset(env, request, new URL(NOT_FOUND, url));
  return new Response(response.body, {
    status: 404,
    headers: response.headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.protocol === 'http:' || url.hostname === 'www.tenonstudio.org') {
      url.protocol = 'https:';
      url.hostname = 'tenonstudio.org';
      return Response.redirect(url.toString(), 301);
    }

    const path = url.pathname;

    // Pretty directory URLs: /apps/flip/ -> /apps/flip/index.html
    if (path.endsWith('/')) {
      const indexUrl = new URL(url);
      indexUrl.pathname = `${path}index.html`;
      const response = await fetchAsset(env, request, indexUrl);
      return response.status === 404 ? notFound(env, request, url) : response;
    }

    const last = path.split('/').pop() ?? '';

    // Extensionless paths: prefer a directory index, then an .html file.
    if (!last.includes('.')) {
      const indexUrl = new URL(url);
      indexUrl.pathname = `${path}/index.html`;
      const indexResponse = await fetchAsset(env, request, indexUrl);
      if (indexResponse.status !== 404) {
        url.pathname = `${path}/`;
        return Response.redirect(url.toString(), 301);
      }

      const htmlUrl = new URL(url);
      htmlUrl.pathname = `${path}.html`;
      const htmlResponse = await fetchAsset(env, request, htmlUrl);
      if (htmlResponse.status !== 404) {
        return Response.redirect(htmlUrl.toString(), 301);
      }
    } else {
      const response = await fetchAsset(env, request, url);
      if (response.status !== 404) return response;
    }

    return notFound(env, request, url);
  }
};
