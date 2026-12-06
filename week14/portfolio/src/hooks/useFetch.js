/*
 * useFetch(url) — the three-state fetch pattern in one reusable hook.
 * Returns { data, loading, error, reload } and aborts the request on cleanup.
 * A short in-memory cache stops the same URL being fetched again on every route change.
 */
(function () {
  "use strict";

  var CACHE_TTL = 5 * 60 * 1000;
  var cache = new Map();

  function readCache(url) {
    var hit = cache.get(url);
    if (!hit) return undefined;
    if (Date.now() - hit.time > CACHE_TTL) {
      cache.delete(url);
      return undefined;
    }
    return hit.data;
  }

  function useFetch(url, options) {
    var initial = url ? readCache(url) : undefined;
    var state = React.useState(function () {
      return {
        data: initial === undefined ? null : initial,
        loading: !!url && initial === undefined,
        error: null
      };
    });
    var view = state[0];
    var setView = state[1];

    var nonceState = React.useState(0);
    var nonce = nonceState[0];
    var setNonce = nonceState[1];

    React.useEffect(
      function () {
        if (!url) {
          setView({ data: null, loading: false, error: null });
          return;
        }

        var cached = readCache(url);
        if (cached !== undefined) {
          setView({ data: cached, loading: false, error: null });
          return;
        }

        var controller = new AbortController();
        var alive = true;

        setView({ data: null, loading: true, error: null });

        fetch(
          url,
          Object.assign({}, options, {
            signal: controller.signal,
            headers: Object.assign(
              { Accept: "application/vnd.github+json" },
              options && options.headers
            )
          })
        )
          .then(function (res) {
            if (!res.ok) {
              var error = new Error("HTTP " + res.status + " " + (res.statusText || ""));
              error.status = res.status;
              throw error;
            }
            if (res.status === 204) return null;
            return res.json();
          })
          .then(function (data) {
            if (!alive) return;
            cache.set(url, { data: data, time: Date.now() });
            setView({ data: data, loading: false, error: null });
          })
          .catch(function (error) {
            if (!alive || error.name === "AbortError") return;
            setView({ data: null, loading: false, error: error });
          });

        return function () {
          alive = false;
          controller.abort();
        };
      },
      [url, nonce]
    );

    return {
      data: view.data,
      loading: view.loading,
      error: view.error,
      reload: function () {
        if (url) cache.delete(url);
        setNonce(function (n) {
          return n + 1;
        });
      }
    };
  }

  window.useFetch = useFetch;
})();
