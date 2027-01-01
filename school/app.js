/* © 2026 مستر شريف حشيش — جميع الحقوق محفوظة. ممنوع النسخ أو التعديل أو إعادة الاستخدام أو النشر بدون إذن كتابي من مستر شريف حشيش. */
/* نسخة المدرس: ?t=معرّف المدرس — اسمه وصورته مكان اسم وصورة مستر شريف، وتتقفل لو اتقفلت من مستر شريف */
(function () {
  var TID = '', K = 'school-tinfo', API = 'https://script.google.com/macros/s/AKfycbyPa7ruyFQzxySODbd3O2CE7EGuzHk--TmAZmOgCKT1YWx-nrVHRXeO4QyA_zkbb2U/exec';
  try {
    var m = /[?&]t=(t[a-z0-9]{5,9})/.exec(location.search);
    if (m) localStorage.setItem('school-t', m[1]);
    TID = localStorage.getItem('school-t') || '';
  } catch (e) {}
  window.TENANT_ID = TID;
  if (!TID) return;
  var info = null;
  try { info = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  if (info && info.t !== TID) info = null;
  window.TENANT = info;
  var NAME = info && info.name ? info.name : '', IMG = info && info.img || '';
  function brand(root) {
    if (!NAME) return;
    var w = document.createTreeWalker(root, 4, null), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('مستر شريف') >= 0 && n.nodeValue.indexOf('الزيادة') < 0) list.push(n);
    list.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/مستر شريف حشيش/g, NAME).replace(/مستر شريف/g, NAME); });
    if (IMG) [].forEach.call(root.querySelectorAll ? root.querySelectorAll('img') : [], function (i) {
      if (/logo\.webp/.test(i.getAttribute('src') || '') && i.src !== IMG) i.src = IMG;
    });
  }
  function lock() {
    document.body.innerHTML = '<div style="padding:60px 20px;text-align:center;font:18px Tahoma,Arial" dir="rtl">🔒 التطبيق متوقف دلوقتي.<br>كلّم المدرس.</div>';
    document.title = NAME || 'التطبيق';
  }
  function run() {
    if (info && info.off) return lock();
    brand(document.body);
    var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { brand(document.body); }, 100); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  function fetchInfo() {
    if (!navigator.onLine) return;
    var x = new XMLHttpRequest();
    x.open('POST', API, true);
    x.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
    x.timeout = 20000;
    x.onload = function () {
      try {
        var j = JSON.parse(x.responseText), first = !info;
        if (!j.ok) { if (j.e === 'none') { localStorage.removeItem('school-t'); localStorage.removeItem(K); } return; }
        var n = { t: TID, name: j.name, img: j.img, off: j.off, p: j.p };
        var changed = !info || info.name !== n.name || info.img !== n.img || info.off !== n.off || info.p !== n.p;
        localStorage.setItem(K, JSON.stringify(n));
        if (changed) location.reload();
      } catch (e) {}
    };
    x.send(JSON.stringify({ a: 'tinfo', t: TID }));
  }
  fetchInfo();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t():"function"==typeof define&&define.amd?define(t):t()}(0,function(){"use strict";function e(e){var t=this.constructor;return this.then(function(n){return t.resolve(e()).then(function(){return n})},function(n){return t.resolve(e()).then(function(){return t.reject(n)})})}function t(e){return new this(function(t,n){function r(e,n){if(n&&("object"==typeof n||"function"==typeof n)){var f=n.then;if("function"==typeof f)return void f.call(n,function(t){r(e,t)},function(n){o[e]={status:"rejected",reason:n},0==--i&&t(o)})}o[e]={status:"fulfilled",value:n},0==--i&&t(o)}if(!e||"undefined"==typeof e.length)return n(new TypeError(typeof e+" "+e+" is not iterable(cannot read property Symbol(Symbol.iterator))"));var o=Array.prototype.slice.call(e);if(0===o.length)return t([]);for(var i=o.length,f=0;o.length>f;f++)r(f,o[f])})}function n(e,t){this.name="AggregateError",this.errors=e,this.message=t||""}function r(e){var t=this;return new t(function(r,o){if(!e||"undefined"==typeof e.length)return o(new TypeError("Promise.any accepts an array"));var i=Array.prototype.slice.call(e);if(0===i.length)return o();for(var f=[],u=0;i.length>u;u++)try{t.resolve(i[u]).then(r)["catch"](function(e){f.push(e),f.length===i.length&&o(new n(f,"All promises were rejected"))})}catch(c){o(c)}})}function o(e){return!(!e||"undefined"==typeof e.length)}function i(){}function f(e){if(!(this instanceof f))throw new TypeError("Promises must be constructed via new");if("function"!=typeof e)throw new TypeError("not a function");this._state=0,this._handled=!1,this._value=undefined,this._deferreds=[],s(e,this)}function u(e,t){for(;3===e._state;)e=e._value;0!==e._state?(e._handled=!0,f._immediateFn(function(){var n=1===e._state?t.onFulfilled:t.onRejected;if(null!==n){var r;try{r=n(e._value)}catch(o){return void a(t.promise,o)}c(t.promise,r)}else(1===e._state?c:a)(t.promise,e._value)})):e._deferreds.push(t)}function c(e,t){try{if(t===e)throw new TypeError("A promise cannot be resolved with itself.");if(t&&("object"==typeof t||"function"==typeof t)){var n=t.then;if(t instanceof f)return e._state=3,e._value=t,void l(e);if("function"==typeof n)return void s(function(e,t){return function(){e.apply(t,arguments)}}(n,t),e)}e._state=1,e._value=t,l(e)}catch(r){a(e,r)}}function a(e,t){e._state=2,e._value=t,l(e)}function l(e){2===e._state&&0===e._deferreds.length&&f._immediateFn(function(){e._handled||f._unhandledRejectionFn(e._value)});for(var t=0,n=e._deferreds.length;n>t;t++)u(e,e._deferreds[t]);e._deferreds=null}function s(e,t){var n=!1;try{e(function(e){n||(n=!0,c(t,e))},function(e){n||(n=!0,a(t,e))})}catch(r){if(n)return;n=!0,a(t,r)}}n.prototype=Error.prototype;var d=setTimeout;f.prototype["catch"]=function(e){return this.then(null,e)},f.prototype.then=function(e,t){var n=new this.constructor(i);return u(this,new function(e,t,n){this.onFulfilled="function"==typeof e?e:null,this.onRejected="function"==typeof t?t:null,this.promise=n}(e,t,n)),n},f.prototype["finally"]=e,f.all=function(e){return new f(function(t,n){function r(e,o){try{if(o&&("object"==typeof o||"function"==typeof o)){var u=o.then;if("function"==typeof u)return void u.call(o,function(t){r(e,t)},n)}i[e]=o,0==--f&&t(i)}catch(c){n(c)}}if(!o(e))return n(new TypeError("Promise.all accepts an array"));var i=Array.prototype.slice.call(e);if(0===i.length)return t([]);for(var f=i.length,u=0;i.length>u;u++)r(u,i[u])})},f.any=r,f.allSettled=t,f.resolve=function(e){return e&&"object"==typeof e&&e.constructor===f?e:new f(function(t){t(e)})},f.reject=function(e){return new f(function(t,n){n(e)})},f.race=function(e){return new f(function(t,n){if(!o(e))return n(new TypeError("Promise.race accepts an array"));for(var r=0,i=e.length;i>r;r++)f.resolve(e[r]).then(t,n)})},f._immediateFn="function"==typeof setImmediate&&function(e){setImmediate(e)}||function(e){d(e,0)},f._unhandledRejectionFn=function(e){void 0!==console&&console&&console.warn("Possible Unhandled Promise Rejection:",e)};var p=function(){if("undefined"!=typeof self)return self;if("undefined"!=typeof window)return window;if("undefined"!=typeof global)return global;throw Error("unable to locate global object")}();"function"!=typeof p.Promise?p.Promise=f:(p.Promise.prototype["finally"]||(p.Promise.prototype["finally"]=e),p.Promise.allSettled||(p.Promise.allSettled=t),p.Promise.any||(p.Promise.any=r))});

;
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (factory((global.WHATWGFetch = {})));
}(this, (function (exports) { 'use strict';

  /* eslint-disable no-prototype-builtins */
  var g =
    (typeof globalThis !== 'undefined' && globalThis) ||
    (typeof self !== 'undefined' && self) ||
    // eslint-disable-next-line no-undef
    (typeof global !== 'undefined' && global) ||
    {};

  var support = {
    searchParams: 'URLSearchParams' in g,
    iterable: 'Symbol' in g && 'iterator' in Symbol,
    blob:
      'FileReader' in g &&
      'Blob' in g &&
      (function() {
        try {
          new Blob();
          return true
        } catch (e) {
          return false
        }
      })(),
    formData: 'FormData' in g,
    arrayBuffer: 'ArrayBuffer' in g
  };

  function isDataView(obj) {
    return obj && DataView.prototype.isPrototypeOf(obj)
  }

  if (support.arrayBuffer) {
    var viewClasses = [
      '[object Int8Array]',
      '[object Uint8Array]',
      '[object Uint8ClampedArray]',
      '[object Int16Array]',
      '[object Uint16Array]',
      '[object Int32Array]',
      '[object Uint32Array]',
      '[object Float32Array]',
      '[object Float64Array]'
    ];

    var isArrayBufferView =
      ArrayBuffer.isView ||
      function(obj) {
        return obj && viewClasses.indexOf(Object.prototype.toString.call(obj)) > -1
      };
  }

  function normalizeName(name) {
    if (typeof name !== 'string') {
      name = String(name);
    }
    if (/[^a-z0-9\-#$%&'*+.^_`|~!]/i.test(name) || name === '') {
      throw new TypeError('Invalid character in header field name: "' + name + '"')
    }
    return name.toLowerCase()
  }

  function normalizeValue(value) {
    if (typeof value !== 'string') {
      value = String(value);
    }
    return value
  }

  // Build a destructive iterator for the value list
  function iteratorFor(items) {
    var iterator = {
      next: function() {
        var value = items.shift();
        return {done: value === undefined, value: value}
      }
    };

    if (support.iterable) {
      iterator[Symbol.iterator] = function() {
        return iterator
      };
    }

    return iterator
  }

  function Headers(headers) {
    this.map = {};

    if (headers instanceof Headers) {
      headers.forEach(function(value, name) {
        this.append(name, value);
      }, this);
    } else if (Array.isArray(headers)) {
      headers.forEach(function(header) {
        if (header.length != 2) {
          throw new TypeError('Headers constructor: expected name/value pair to be length 2, found' + header.length)
        }
        this.append(header[0], header[1]);
      }, this);
    } else if (headers) {
      Object.getOwnPropertyNames(headers).forEach(function(name) {
        this.append(name, headers[name]);
      }, this);
    }
  }

  Headers.prototype.append = function(name, value) {
    name = normalizeName(name);
    value = normalizeValue(value);
    var oldValue = this.map[name];
    this.map[name] = oldValue ? oldValue + ', ' + value : value;
  };

  Headers.prototype['delete'] = function(name) {
    delete this.map[normalizeName(name)];
  };

  Headers.prototype.get = function(name) {
    name = normalizeName(name);
    return this.has(name) ? this.map[name] : null
  };

  Headers.prototype.has = function(name) {
    return this.map.hasOwnProperty(normalizeName(name))
  };

  Headers.prototype.set = function(name, value) {
    this.map[normalizeName(name)] = normalizeValue(value);
  };

  Headers.prototype.forEach = function(callback, thisArg) {
    for (var name in this.map) {
      if (this.map.hasOwnProperty(name)) {
        callback.call(thisArg, this.map[name], name, this);
      }
    }
  };

  Headers.prototype.keys = function() {
    var items = [];
    this.forEach(function(value, name) {
      items.push(name);
    });
    return iteratorFor(items)
  };

  Headers.prototype.values = function() {
    var items = [];
    this.forEach(function(value) {
      items.push(value);
    });
    return iteratorFor(items)
  };

  Headers.prototype.entries = function() {
    var items = [];
    this.forEach(function(value, name) {
      items.push([name, value]);
    });
    return iteratorFor(items)
  };

  if (support.iterable) {
    Headers.prototype[Symbol.iterator] = Headers.prototype.entries;
  }

  function consumed(body) {
    if (body._noBody) return
    if (body.bodyUsed) {
      return Promise.reject(new TypeError('Already read'))
    }
    body.bodyUsed = true;
  }

  function fileReaderReady(reader) {
    return new Promise(function(resolve, reject) {
      reader.onload = function() {
        resolve(reader.result);
      };
      reader.onerror = function() {
        reject(reader.error);
      };
    })
  }

  function readBlobAsArrayBuffer(blob) {
    var reader = new FileReader();
    var promise = fileReaderReady(reader);
    reader.readAsArrayBuffer(blob);
    return promise
  }

  function readBlobAsText(blob) {
    var reader = new FileReader();
    var promise = fileReaderReady(reader);
    var match = /charset=([A-Za-z0-9_-]+)/.exec(blob.type);
    var encoding = match ? match[1] : 'utf-8';
    reader.readAsText(blob, encoding);
    return promise
  }

  function readArrayBufferAsText(buf) {
    var view = new Uint8Array(buf);
    var chars = new Array(view.length);

    for (var i = 0; i < view.length; i++) {
      chars[i] = String.fromCharCode(view[i]);
    }
    return chars.join('')
  }

  function bufferClone(buf) {
    if (buf.slice) {
      return buf.slice(0)
    } else {
      var view = new Uint8Array(buf.byteLength);
      view.set(new Uint8Array(buf));
      return view.buffer
    }
  }

  function Body() {
    this.bodyUsed = false;

    this._initBody = function(body) {
      /*
        fetch-mock wraps the Response object in an ES6 Proxy to
        provide useful test harness features such as flush. However, on
        ES5 browsers without fetch or Proxy support pollyfills must be used;
        the proxy-pollyfill is unable to proxy an attribute unless it exists
        on the object before the Proxy is created. This change ensures
        Response.bodyUsed exists on the instance, while maintaining the
        semantic of setting Request.bodyUsed in the constructor before
        _initBody is called.
      */
      // eslint-disable-next-line no-self-assign
      this.bodyUsed = this.bodyUsed;
      this._bodyInit = body;
      if (!body) {
        this._noBody = true;
        this._bodyText = '';
      } else if (typeof body === 'string') {
        this._bodyText = body;
      } else if (support.blob && Blob.prototype.isPrototypeOf(body)) {
        this._bodyBlob = body;
      } else if (support.formData && FormData.prototype.isPrototypeOf(body)) {
        this._bodyFormData = body;
      } else if (support.searchParams && URLSearchParams.prototype.isPrototypeOf(body)) {
        this._bodyText = body.toString();
      } else if (support.arrayBuffer && support.blob && isDataView(body)) {
        this._bodyArrayBuffer = bufferClone(body.buffer);
        // IE 10-11 can't handle a DataView body.
        this._bodyInit = new Blob([this._bodyArrayBuffer]);
      } else if (support.arrayBuffer && (ArrayBuffer.prototype.isPrototypeOf(body) || isArrayBufferView(body))) {
        this._bodyArrayBuffer = bufferClone(body);
      } else {
        this._bodyText = body = Object.prototype.toString.call(body);
      }

      if (!this.headers.get('content-type')) {
        if (typeof body === 'string') {
          this.headers.set('content-type', 'text/plain;charset=UTF-8');
        } else if (this._bodyBlob && this._bodyBlob.type) {
          this.headers.set('content-type', this._bodyBlob.type);
        } else if (support.searchParams && URLSearchParams.prototype.isPrototypeOf(body)) {
          this.headers.set('content-type', 'application/x-www-form-urlencoded;charset=UTF-8');
        }
      }
    };

    if (support.blob) {
      this.blob = function() {
        var rejected = consumed(this);
        if (rejected) {
          return rejected
        }

        if (this._bodyBlob) {
          return Promise.resolve(this._bodyBlob)
        } else if (this._bodyArrayBuffer) {
          return Promise.resolve(new Blob([this._bodyArrayBuffer]))
        } else if (this._bodyFormData) {
          throw new Error('could not read FormData body as blob')
        } else {
          return Promise.resolve(new Blob([this._bodyText]))
        }
      };
    }

    this.arrayBuffer = function() {
      if (this._bodyArrayBuffer) {
        var isConsumed = consumed(this);
        if (isConsumed) {
          return isConsumed
        } else if (ArrayBuffer.isView(this._bodyArrayBuffer)) {
          return Promise.resolve(
            this._bodyArrayBuffer.buffer.slice(
              this._bodyArrayBuffer.byteOffset,
              this._bodyArrayBuffer.byteOffset + this._bodyArrayBuffer.byteLength
            )
          )
        } else {
          return Promise.resolve(this._bodyArrayBuffer)
        }
      } else if (support.blob) {
        return this.blob().then(readBlobAsArrayBuffer)
      } else {
        throw new Error('could not read as ArrayBuffer')
      }
    };

    this.text = function() {
      var rejected = consumed(this);
      if (rejected) {
        return rejected
      }

      if (this._bodyBlob) {
        return readBlobAsText(this._bodyBlob)
      } else if (this._bodyArrayBuffer) {
        return Promise.resolve(readArrayBufferAsText(this._bodyArrayBuffer))
      } else if (this._bodyFormData) {
        throw new Error('could not read FormData body as text')
      } else {
        return Promise.resolve(this._bodyText)
      }
    };

    if (support.formData) {
      this.formData = function() {
        return this.text().then(decode)
      };
    }

    this.json = function() {
      return this.text().then(JSON.parse)
    };

    return this
  }

  // HTTP methods whose capitalization should be normalized
  var methods = ['CONNECT', 'DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT', 'TRACE'];

  function normalizeMethod(method) {
    var upcased = method.toUpperCase();
    return methods.indexOf(upcased) > -1 ? upcased : method
  }

  function Request(input, options) {
    if (!(this instanceof Request)) {
      throw new TypeError('Please use the "new" operator, this DOM object constructor cannot be called as a function.')
    }

    options = options || {};
    var body = options.body;

    if (input instanceof Request) {
      if (input.bodyUsed) {
        throw new TypeError('Already read')
      }
      this.url = input.url;
      this.credentials = input.credentials;
      if (!options.headers) {
        this.headers = new Headers(input.headers);
      }
      this.method = input.method;
      this.mode = input.mode;
      this.signal = input.signal;
      if (!body && input._bodyInit != null) {
        body = input._bodyInit;
        input.bodyUsed = true;
      }
    } else {
      this.url = String(input);
    }

    this.credentials = options.credentials || this.credentials || 'same-origin';
    if (options.headers || !this.headers) {
      this.headers = new Headers(options.headers);
    }
    this.method = normalizeMethod(options.method || this.method || 'GET');
    this.mode = options.mode || this.mode || null;
    this.signal = options.signal || this.signal || (function () {
      if ('AbortController' in g) {
        var ctrl = new AbortController();
        return ctrl.signal;
      }
    }());
    this.referrer = null;

    if ((this.method === 'GET' || this.method === 'HEAD') && body) {
      throw new TypeError('Body not allowed for GET or HEAD requests')
    }
    this._initBody(body);

    if (this.method === 'GET' || this.method === 'HEAD') {
      if (options.cache === 'no-store' || options.cache === 'no-cache') {
        // Search for a '_' parameter in the query string
        var reParamSearch = /([?&])_=[^&]*/;
        if (reParamSearch.test(this.url)) {
          // If it already exists then set the value with the current time
          this.url = this.url.replace(reParamSearch, '$1_=' + new Date().getTime());
        } else {
          // Otherwise add a new '_' parameter to the end with the current time
          var reQueryString = /\?/;
          this.url += (reQueryString.test(this.url) ? '&' : '?') + '_=' + new Date().getTime();
        }
      }
    }
  }

  Request.prototype.clone = function() {
    return new Request(this, {body: this._bodyInit})
  };

  function decode(body) {
    var form = new FormData();
    body
      .trim()
      .split('&')
      .forEach(function(bytes) {
        if (bytes) {
          var split = bytes.split('=');
          var name = split.shift().replace(/\+/g, ' ');
          var value = split.join('=').replace(/\+/g, ' ');
          form.append(decodeURIComponent(name), decodeURIComponent(value));
        }
      });
    return form
  }

  function parseHeaders(rawHeaders) {
    var headers = new Headers();
    // Replace instances of \r\n and \n followed by at least one space or horizontal tab with a space
    // https://tools.ietf.org/html/rfc7230#section-3.2
    var preProcessedHeaders = rawHeaders.replace(/\r?\n[\t ]+/g, ' ');
    // Avoiding split via regex to work around a common IE11 bug with the core-js 3.6.0 regex polyfill
    // https://github.com/github/fetch/issues/748
    // https://github.com/zloirock/core-js/issues/751
    preProcessedHeaders
      .split('\r')
      .map(function(header) {
        return header.indexOf('\n') === 0 ? header.substr(1, header.length) : header
      })
      .forEach(function(line) {
        var parts = line.split(':');
        var key = parts.shift().trim();
        if (key) {
          var value = parts.join(':').trim();
          try {
            headers.append(key, value);
          } catch (error) {
            console.warn('Response ' + error.message);
          }
        }
      });
    return headers
  }

  Body.call(Request.prototype);

  function Response(bodyInit, options) {
    if (!(this instanceof Response)) {
      throw new TypeError('Please use the "new" operator, this DOM object constructor cannot be called as a function.')
    }
    if (!options) {
      options = {};
    }

    this.type = 'default';
    this.status = options.status === undefined ? 200 : options.status;
    if (this.status < 200 || this.status > 599) {
      throw new RangeError("Failed to construct 'Response': The status provided (0) is outside the range [200, 599].")
    }
    this.ok = this.status >= 200 && this.status < 300;
    this.statusText = options.statusText === undefined ? '' : '' + options.statusText;
    this.headers = new Headers(options.headers);
    this.url = options.url || '';
    this._initBody(bodyInit);
  }

  Body.call(Response.prototype);

  Response.prototype.clone = function() {
    return new Response(this._bodyInit, {
      status: this.status,
      statusText: this.statusText,
      headers: new Headers(this.headers),
      url: this.url
    })
  };

  Response.error = function() {
    var response = new Response(null, {status: 200, statusText: ''});
    response.ok = false;
    response.status = 0;
    response.type = 'error';
    return response
  };

  var redirectStatuses = [301, 302, 303, 307, 308];

  Response.redirect = function(url, status) {
    if (redirectStatuses.indexOf(status) === -1) {
      throw new RangeError('Invalid status code')
    }

    return new Response(null, {status: status, headers: {location: url}})
  };

  exports.DOMException = g.DOMException;
  try {
    new exports.DOMException();
  } catch (err) {
    exports.DOMException = function(message, name) {
      this.message = message;
      this.name = name;
      var error = Error(message);
      this.stack = error.stack;
    };
    exports.DOMException.prototype = Object.create(Error.prototype);
    exports.DOMException.prototype.constructor = exports.DOMException;
  }

  function fetch(input, init) {
    return new Promise(function(resolve, reject) {
      var request = new Request(input, init);

      if (request.signal && request.signal.aborted) {
        return reject(new exports.DOMException('Aborted', 'AbortError'))
      }

      var xhr = new XMLHttpRequest();

      function abortXhr() {
        xhr.abort();
      }

      xhr.onload = function() {
        var options = {
          statusText: xhr.statusText,
          headers: parseHeaders(xhr.getAllResponseHeaders() || '')
        };
        // This check if specifically for when a user fetches a file locally from the file system
        // Only if the status is out of a normal range
        if (request.url.indexOf('file://') === 0 && (xhr.status < 200 || xhr.status > 599)) {
          options.status = 200;
        } else {
          options.status = xhr.status;
        }
        options.url = 'responseURL' in xhr ? xhr.responseURL : options.headers.get('X-Request-URL');
        var body = 'response' in xhr ? xhr.response : xhr.responseText;
        setTimeout(function() {
          resolve(new Response(body, options));
        }, 0);
      };

      xhr.onerror = function() {
        setTimeout(function() {
          reject(new TypeError('Network request failed'));
        }, 0);
      };

      xhr.ontimeout = function() {
        setTimeout(function() {
          reject(new TypeError('Network request timed out'));
        }, 0);
      };

      xhr.onabort = function() {
        setTimeout(function() {
          reject(new exports.DOMException('Aborted', 'AbortError'));
        }, 0);
      };

      function fixUrl(url) {
        try {
          return url === '' && g.location.href ? g.location.href : url
        } catch (e) {
          return url
        }
      }

      xhr.open(request.method, fixUrl(request.url), true);

      if (request.credentials === 'include') {
        xhr.withCredentials = true;
      } else if (request.credentials === 'omit') {
        xhr.withCredentials = false;
      }

      if ('responseType' in xhr) {
        if (support.blob) {
          xhr.responseType = 'blob';
        } else if (
          support.arrayBuffer
        ) {
          xhr.responseType = 'arraybuffer';
        }
      }

      if (init && typeof init.headers === 'object' && !(init.headers instanceof Headers || (g.Headers && init.headers instanceof g.Headers))) {
        var names = [];
        Object.getOwnPropertyNames(init.headers).forEach(function(name) {
          names.push(normalizeName(name));
          xhr.setRequestHeader(name, normalizeValue(init.headers[name]));
        });
        request.headers.forEach(function(value, name) {
          if (names.indexOf(name) === -1) {
            xhr.setRequestHeader(name, value);
          }
        });
      } else {
        request.headers.forEach(function(value, name) {
          xhr.setRequestHeader(name, value);
        });
      }

      if (request.signal) {
        request.signal.addEventListener('abort', abortXhr);

        xhr.onreadystatechange = function() {
          // DONE (success or failure)
          if (xhr.readyState === 4) {
            request.signal.removeEventListener('abort', abortXhr);
          }
        };
      }

      xhr.send(typeof request._bodyInit === 'undefined' ? null : request._bodyInit);
    })
  }

  fetch.polyfill = true;

  if (!g.fetch) {
    g.fetch = fetch;
    g.Headers = Headers;
    g.Request = Request;
    g.Response = Response;
  }

  exports.Headers = Headers;
  exports.Request = Request;
  exports.Response = Response;
  exports.fetch = fetch;

  Object.defineProperty(exports, '__esModule', { value: true });

})));

;
(function(){'use strict';var OWNER='rahuqhasna-debug';var REPO='rahuqhasna-debug.github.io';var ROOT='school';var TEACHER_WA=(window.TENANT&&window.TENANT.p)||'201013093208';var API='https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/';var TRACK_URL='https://script.google.com/macros/s/AKfycbyPa7ruyFQzxySODbd3O2CE7EGuzHk--TmAZmOgCKT1YWx-nrVHRXeO4QyA_zkbb2U/exec';var GRADES={g4:['الصف الرابع الابتدائي','#0d9488'],g5:['الصف الخامس الابتدائي','#2563eb'],g6:['الصف السادس الابتدائي','#7c3aed'],m1:['الصف الأول الإعدادي','#db2777'],m2:['الصف الثاني الإعدادي','#ea580c'],m3:['الصف الثالث الإعدادي','#b45309'],s1:['الصف الأول الثانوي','#475569']};var G=window.GRADE||'g4';var info=GRADES[G]||['دروس مستر شريف','#0d9488'];var LS='school-'+G+'-';var CACHE='lessons-'+G;function load(k,d){try{var v=localStorage.getItem(LS+k);return v?JSON.parse(v):d;}catch(e){return d;}}function save(k,v){try{localStorage.setItem(LS+k,JSON.stringify(v));}catch(e){}}function $(id){return document.getElementById(id);}function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}var list=load('list',[]);var busy=false;document.documentElement.style.setProperty('--c',info[1]);document.title='مستر شريف — '+info[0];document.body.innerHTML='<header><img class="hlogo" src="../logo.webp" alt=""><div class="h1">مستر شريف حشيش</div><div class="h2" id="gname"></div></header>'+'<nav><button id="tabL" class="on">📚 الدروس</button><button id="tabA">💬 اسأل مستر شريف</button></nav>'+'<main>'+'<section id="secL">'+'<div id="nameCard" class="card hide"><b>✍️ اكتب اسمك الثلاثي</b><p>عشان مستر شريف يعرف مذاكرتك ودرجاتك.</p><input id="nm" maxlength="60" placeholder="اسمك الثلاثي" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:2px solid #ccc;margin-bottom:8px"><button id="nmBtn" class="btn">حفظ</button></div>'+'<div id="install" class="card hide"><b>📲 ثبّت التطبيق على جهازك</b><p id="installTxt"></p><button id="installBtn" class="btn hide">تثبيت</button></div>'+'<div id="todo"></div>'+'<div id="news"></div>'+'<div id="exams"></div>'+'<div id="feed"></div>'+'<button id="parentBtn" class="exbtn par"><b>👨‍👩‍👦 ولي الأمر: امتحن ابنك</b><span>اختار الدروس، وشوف نتيجته بنفسك</span></button>'+'<button id="upd" class="btn">🔄 تحديث الدروس</button>'+'<div id="status" class="status"></div>'+'<div id="lessons"></div>'+'<button id="unregBtn" class="exopt" style="margin-top:18px;font-size:14px;opacity:.75">📴 إلغاء تسجيل الجهاز (لنقل التطبيق لموبايل تاني)</button>'+'</section>'+'<section id="secA" class="hide">'+'<div class="card"><b>اكتب سؤالك من المنهج</b>'+'<textarea id="q" rows="2" placeholder="مثال: ما أهمية نهر النيل؟"></textarea>'+'<button id="askBtn" class="btn">اسأل</button></div>'+'<div id="ans"></div>'+'</section>'+'</main>'+'<img id="wm" src="../logo.webp" alt="">'+'<div id="viewer" class="hide"><div class="vbar"><button id="back">➡ رجوع</button><span id="vtitle"></span></div><iframe id="frame" title="الدرس"></iframe></div>'+'<div id="exam" class="hide"></div>'+'<div id="lock" class="hide"><div class="lockbox">'+'<img class="llogo" src="../logo.webp" alt=""><div class="lh1">🔒 مستر شريف حشيش</div><div class="lh2" id="lgname"></div>'+'<p>عشان تفتح التطبيق محتاج <b>كود تفعيل</b> من مستر شريف. اكتب اسمك ثلاثي ورقم واتساب ولي الأمر (المشترك في جروب الصف).</p>'+'<input id="sname" placeholder="اسم الطالب ثلاثي">'+'<input id="sphone" type="tel" dir="ltr" maxlength="16" inputmode="tel" placeholder="رقم واتساب ولي الأمر 01xxxxxxxxx">'+'<button type="button" id="reqBtn" class="btn">📩 اطلب كود التفعيل من مستر شريف</button>'+'<a id="waBtn" class="btn wa" target="_blank" rel="noopener">📲 أو كلّم مستر شريف واتساب</a>'+'<div class="lbl">الكود (انسخه من الرسالة والصقه هنا)</div>'+'<input id="code" dir="ltr" maxlength="20" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="الكود">'+'<button type="button" id="pasteBtn" class="btn">📋 الصق الكود</button>'+'<button id="actBtn" class="btn">🔓 فتح التطبيق</button>'+'<div id="lockMsg" class="status"></div>'+'</div></div>';var css=document.createElement('style');css.textContent='.exbtn{display:block;width:100%;text-align:right;font:inherit;border:3px solid #7b2ff7;border-radius:18px;background:#f1e6ff;color:#2a1650;padding:12px 14px;margin:0 0 12px;cursor:pointer}.exbtn b{display:block;font-size:19px}.exbtn.new{background:#fff3c4;border-color:#ff7a1a}'+'#exam{position:fixed;top:0;left:0;right:0;bottom:0;z-index:30;background:#f4eefc;color:#2a1650;overflow:auto;-webkit-overflow-scrolling:touch}#exam.hide{display:none}.exbody{max-width:700px;margin:0 auto;padding:12px 12px 40px}#exam .card b{display:block;font-size:19px;line-height:1.7}'+'#exam textarea{width:100%;box-sizing:border-box;font:inherit;border:3px solid #b98af0;border-radius:14px;padding:10px;margin-top:8px}.exopt{display:block;width:100%;text-align:right;font:inherit;background:#fff;color:#2a1650;border:3px solid #d9c2fb;border-radius:14px;padding:10px 12px;margin-top:8px;cursor:pointer}.exopt.on{background:#7b2ff7;border-color:#7b2ff7;color:#fff;font-weight:700}'+'.exscore{font-size:22px;font-weight:800;text-align:center}.exgood,.exbad,.exwait{display:inline-block;border-radius:10px;padding:2px 12px;font-weight:700}.exgood{background:#d7f9e0;color:#0d7a35}.exbad{background:#ffe0e5;color:#b3122f}.exwait{background:#fff3c4;color:#8a5a00}'+'.exbtn.par{background:#e3fbef;border-color:#12a866}.news{background:#ffe3f3;border:3px solid #e6399b;border-radius:18px;color:#2a1650;padding:12px 14px;margin:0 0 12px}.news b{display:block;font-size:19px;color:#b0126e}'+'#exam input.pin{width:100%;box-sizing:border-box;font:inherit;font-size:24px;text-align:center;border:3px solid #b98af0;border-radius:14px;padding:10px;margin-top:8px}.chk{display:block;padding:8px 2px;border-bottom:2px dashed #e5d5fb}.chk input{width:22px;height:22px;vertical-align:middle;margin:0 0 0 8px}#exam summary{font-weight:700;padding:8px 0;cursor:pointer}'+'.todo{background:#ff3b5c;color:#fff;border-radius:16px;padding:10px 14px;margin:0 0 10px;font-size:19px;font-weight:800}.todo i{font-style:normal;display:inline-block;min-width:28px;text-align:center;background:#fff;color:#ff3b5c;border-radius:14px;margin-right:8px;padding:0 6px}'+'.exbtn.fd{background:#e6f4ff;border-color:#1c7ed6}.fdrow{margin-top:6px}.fdc{display:inline-block;margin:0 0 6px 6px;border-radius:10px;padding:3px 9px;font-weight:700;font-size:15px;color:#2a1650;border:2px solid rgba(0,0,0,.08)}'+'.fdses{background:#fff;border-radius:14px;padding:10px 12px;margin-top:8px;border-right:8px solid #ccc}.fdses small{display:block;color:#6b5a8a}.fdm{display:flex;justify-content:space-between;background:#fff;border-radius:12px;padding:8px 12px;margin-top:6px;font-weight:700}';document.head.appendChild(css);$('gname').textContent=info[0];$('lgname').textContent=info[0];function tab(a){$('secL').classList.toggle('hide',a);$('secA').classList.toggle('hide',!a);$('tabL').classList.toggle('on',!a);$('tabA').classList.toggle('on',a);}$('tabL').onclick=function(){tab(false);};$('tabA').onclick=function(){tab(true);};function title(name){return name.replace(/\.html?$/i,'').replace(/^\d+[\s._\-]*/,'').replace(/_/g,' ').trim()||name;}function lessonUrl(name){return new URL('lessons/'+encodeURIComponent(name),location.href).href;}var UNITS_ALL={g4:{1:'🧭 الوحدة الأولى: اتجاهاتنا ترسم خطواتنا',2:'🏙️ الوحدة الثانية: مدينتنا وحياتنا اليومية',3:'🇪🇬 الوحدة الثالثة: مصر وطننا'},g6:{1:'🌍 الوحدة الأولى: وطننا العربي (خصائص وتحديات)',2:'🕌 الوحدة الثانية: الدولة الإسلامية من النشأة إلى العالمية',3:'💰 الوحدة الثالثة: وطننا العربي والتنمية الاقتصادية'},g5:{1:'🗺️ الوحدة الأولى: مصر موقع متميز وطبيعة متنوعة',2:'🔺 الوحدة الثانية: الحضارة المصرية القديمة',3:'💎 الوحدة الثالثة: كنوز مصر'},m1:{1:'🌍 الوحدة الأولى: الملامح الطبيعية لقارة إفريقيا وحضاراتها القديمة',2:'🔺 الوحدة الثانية: الحضارة المصرية القديمة وعلاقتها بحضارات إفريقيا',3:'🌴 الوحدة الثالثة: النظم البيئية في قارة إفريقيا',4:'🕌 الوحدة الرابعة: علاقة مصر بإفريقيا خلال العصور الوسطى'},m2:{1:'🏔️ الوحدة الأولى: الملامح الطبيعية لقارتي آسيا وأوروبا',2:'🏯 الوحدة الثانية: الحضارات القديمة في قارة آسيا وعلاقتها بمصر',3:'🌲 الوحدة الثالثة: النظم البيئية في قارتي آسيا وأوروبا',4:'🏛️ الوحدة الرابعة: الحضارات القديمة في قارة أوروبا وعلاقتها بمصر'},m3:{1:'🌎 الوحدة الأولى: قارات العالم الجديد (الموقع والحضارات والكشوف)',2:'🏛️ الوحدة الثانية: مصر في عصر محمد علي وخلفائه',3:'🌲 الوحدة الثالثة: النظم البيئية في قارات العالم الجديد',4:'🇪🇬 الوحدة الرابعة: الحركة الوطنية المصرية'},s1:{1:'🏛️ الوحدة الأولى: مدخل لدراسة حضارة مصر والعالم القديم',2:'🔺 الوحدة الثانية: حضارة مصر القديمة (الفرعونية)'}};var UNITS=UNITS_ALL[G]||UNITS_ALL.g4;function parseName(name){var m=name.match(/^(\d+)\.(\d+)\s+(.+?)\.html?$/i);return m?{u:+m[1],n:+m[2],t:m[3].replace(/_/g,' ')}:null;}function setStatus(t){$('status').textContent=t||'';}function render(){var box=$('lessons');box.innerHTML='';if(!list.length){box.appendChild(el('div','empty','لسه مفيش دروس. دوس «تحديث الدروس» وإنت معاك نت.'));return;}var lastU=null;list.forEach(function(l,i){var pr=parseName(l.name),gu=pr?pr.u:0;if(gu!==lastU){if(lastU&&window.SUMX)box.appendChild(SUMX.unitBtn(lastU,UNITS[lastU]||'الوحدة '+lastU,list));lastU=gu;box.appendChild(el('div','unit',gu?UNITS[gu]||'الوحدة '+gu:'📚 دروس تانية'));}var b=el('button','lesson'+(l.ok?'':' wait'));b.appendChild(el('span','num',pr?String(pr.n):String(i+1)));b.appendChild(el('span','lt',pr?pr.t:title(l.name)));b.appendChild(el('span','tag',l.ok?'✔ جاهز بدون نت':'⬇ لسه ماتنزلش'));if(window.SUMX)b.appendChild(SUMX.row(l,function(m){openLesson(l,m);}));b.onclick=function(){openLesson(l);};box.appendChild(b);});if(window.SUMX){if(lastU)box.appendChild(SUMX.unitBtn(lastU,UNITS[lastU]||'الوحدة '+lastU,list));box.appendChild(SUMX.fullBtn());}}function frameGo(url){var f=$('frame');try{f.contentWindow.location.replace(url);}catch(e){f.src=url;}}var viewing=false;var LOGO=new URL('../logo.webp',location.href).href;var FONT='https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&display=swap';function addCss(d,href){var l=d.createElement('link');l.rel='stylesheet';l.href=href;d.head.appendChild(l);}addCss(document,FONT);function brand(){var d;try{d=$('frame').contentDocument;}catch(e){return;}if(!d||!d.body||d.location.href==='about:blank'||d.getElementById('shwm'))return;var st=d.createElement('style');st.textContent='#shlogo{display:block;width:88px;height:88px;margin:4px auto}'+'#noshwm{position:fixed;top:50%;left:50%;width:72vmin;height:72vmin;margin:-36vmin 0 0 -36vmin;opacity:.05;pointer-events:none;z-index:2147483000}'+'@media print{#shwm{opacity:.13;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';d.head.appendChild(st);addCss(d,FONT);addCss(d,new URL('../theme.css',location.href).href);var js=d.createElement('script');js.src=new URL('../theme.js',location.href).href;d.head.appendChild(js);function img(id){var i=d.createElement('img');i.id=id;i.src=LOGO;i.alt='';return i;}var m=d.createElement('meta');m.id='shwm';d.head.appendChild(m);}$('frame').addEventListener('load',brand);var WANT='',TRIES=0;function byTxt(d,w){var all=d.querySelectorAll('button,a,[onclick],[role=button]'),best=null;for(var i=0;i<all.length;i++){var t=(all[i].textContent||'').replace(/\s+/g,' ');if(t.indexOf(w)>=0&&t.length<80&&(!best||t.length<best.textContent.length))best=all[i];}return best;}function pressMode(){if(!WANT)return;try{var d=$('frame').contentDocument,w=WANT,b=d&&d.body&&(d.getElementById(w==='g'?'bg':'bx')||d.querySelector(w==='g'?'[data-go="games"]':'[data-go="parts"]')||byTxt(d,w==='g'?'الألعاب':'الشرح'));if(b){WANT='';b.click();}else if(++TRIES<15)setTimeout(pressMode,200);}catch(e){}}$('frame').addEventListener('load',function(){TRIES=0;pressMode();});function openLesson(l,m){WANT=m||'';TRIES=0;if(!myName()){askName();return;}if(!l.ok&&!navigator.onLine){setStatus('الدرس ده لسه ماتنزلش. افتح النت ودوس «تحديث الدروس».');return;}var pn=parseName(l.name);$('vtitle').textContent=pn?pn.t:title(l.name);frameGo(lessonUrl(l.name));$('viewer').classList.remove('hide');if(!viewing){viewing=true;}}function closeLesson(){viewing=false;$('viewer').classList.add('hide');frameGo('about:blank');setTimeout(flush,500);}$('back').onclick=function(){if(viewing&&history.state&&history.state.lesson)history.back();else closeLesson();};function fetchList(){var dir=ROOT+'/'+G+'/lessons';var isLesson=function isLesson(n){return /\.html?$/i.test(n);};return fetch('https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/'+dir+'?ref=main&t='+Date.now(),{cache:'no-store',signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(20000):undefined}).then(function(r){if(r.status===404)return[];if(!r.ok)throw new Error('api');return r.json().then(function(j){return j.filter(function(f){return f.type==='file'&&isLesson(f.name);}).map(function(f){return{name:f.name,sha:f.sha,size:f.size};});});}).catch(function(){return fetch('https://data.jsdelivr.com/v1/packages/gh/'+OWNER+'/'+REPO+'@main?structure=flat',{cache:'no-store',signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(20000):undefined}).then(function(r){if(!r.ok)throw new Error('cdn');return r.json();}).then(function(j){var pre='/'+dir+'/';return(j.files||[]).filter(function(f){return f.name.indexOf(pre)===0&&f.name.indexOf('/',pre.length)<0&&isLesson(f.name);}).map(function(f){return{name:f.name.slice(pre.length),sha:f.hash,size:f.size};});});});}function update(manual){if(busy||!window.caches)return Promise.resolve();busy=true;$('upd').disabled=true;setStatus('جاري البحث عن دروس جديدة…');var cache,remote,old={};list.forEach(function(l){old[l.name]=l;});return Promise.all([fetchList(),caches.open(CACHE)]).then(function(res){remote=res[0];cache=res[1];remote.sort(function(a,b){var pa=parseName(a.name),pb=parseName(b.name);if(pa&&pb)return pa.u-pb.u||pa.n-pb.n;if(pa)return-1;if(pb)return 1;return a.name.localeCompare(b.name,'ar',{numeric:true});});var todo=[],fail=0,done=0;return Promise.all(remote.map(function(r){return cache.match(lessonUrl(r.name)).then(function(m){r.has=!!m;});})).then(function(){remote.forEach(function(r){var o=old[r.name];r.ok=!!(o&&o.ok&&o.sha===r.sha&&r.has);if(!r.ok)todo.push(r);});var chain=Promise.resolve();todo.forEach(function(r,i){chain=chain.then(function(){setStatus('جاري تنزيل الدرس '+(i+1)+' من '+todo.length+'…');var u=lessonUrl(r.name);return fetch(u+'?v='+encodeURIComponent(r.sha),{cache:'no-store',signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(40000):undefined}).then(function(resp){if(!resp.ok)throw new Error('dl');return cache.put(u,resp);}).then(function(){r.ok=true;done++;},function(){fail++;});});});return chain.then(function(){var keep={};remote.forEach(function(r){keep[r.name]=1;});return Promise.all(list.filter(function(l){return!keep[l.name];}).map(function(l){return cache.delete(lessonUrl(l.name));}));}).then(function(){list=remote;save('list',list);render();if(fail)setStatus('نزل '+done+' درس، وفيه '+fail+' لسه بيتجهز. جرّب «تحديث» تاني بعد دقيقتين.');else if(done)setStatus('✔ تم تنزيل '+done+' درس جديد. كل الدروس شغالة بدون نت.');else setStatus(list.length?'✔ كل الدروس محدّثة وشغالة بدون نت.':'');});});}).catch(function(){setStatus(manual?'مفيش نت دلوقتي. الدروس اللي نزلت قبل كده شغالة عادي.':'');}).then(function(){busy=false;$('upd').disabled=false;});}$('upd').onclick=function(){update(true);inbox();};var qa=[];var STOP={};'ما ماذا من هو هي في على عن الي الى هل كم لماذا كيف متي اين ان او ثم التي الذي هذا هذه ذلك بم علل اذكر وضح عرف اكتب ماهي ماهو يعني ايه ازاي ليه هي هو كان يكون به بها له لها مع بين عند علي اللي لما فين كام مين اسم ده دي دول انا احنا هما بتاع بتاعه كده عايز اعرف قولي لو سمحت'.split(' ').forEach(function(w){STOP[w]=1;});function norm(s){return String(s).replace(/[ً-ْٰـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^ء-ي٠-٩0-9a-zA-Z]+/g,' ').toLowerCase().trim();}function toks(s){var out=[];norm(s).split(' ').forEach(function(w){if(w.length>4&&w.indexOf('ال')===0)w=w.slice(2);else if(w.length>4&&/^(بال|لل|وال|كال|فال)/.test(w))w=w.replace(/^(بال|وال|كال|فال|لل)/,'');if(w.length>5&&/(ات|ين|ون)$/.test(w))w=w.slice(0,-2);else if(w.length>4&&/ه$/.test(w))w=w.slice(0,-1);if(w.length>1&&!STOP[w]&&out.indexOf(w)<0)out.push(w);});return out;}function same(w,e){if(e===w)return 1;if(w.length>=3&&e.length>=3&&(e.indexOf(w)===0||w.indexOf(e)===0))return 0.7;return 0;}function cover(qt,et){if(!qt.length)return 0;var hit=0;qt.forEach(function(w){var w2=w.length>3&&w.charAt(0)==='و'?w.slice(1):null;for(var i=0;i<et.length;i++){if(same(w,et[i])||w2&&same(w2,et[i])){hit++;break;}}});return hit/qt.length;}function score(qt,et,n){if(!qt.length||!et.length)return 0;var sum=0;qt.forEach(function(w){var best=0,w2=w.length>3&&w.charAt(0)==='و'?w.slice(1):null;for(var i=0;i<et.length&&best<1;i++){var e=et[i];best=Math.max(best,same(w,e));if(w2)best=Math.max(best,same(w2,e));if(e.length>3&&e.charAt(0)==='و')best=Math.max(best,same(w,e.slice(1)));}sum+=best;});return 0.7*sum/qt.length+0.3*Math.min(1,sum/(n||et.length));}function showAnswer(x,box){var c=el('div','card answer');c.appendChild(el('div','aq',x.q));c.appendChild(el('div','aa',x.a));if(x.ref)c.appendChild(el('div','ar','📖 '+x.ref));box.appendChild(c);}function ask(){var box=$('ans');box.innerHTML='';var text=$('q').value.trim();if(!text)return;if(!qa.length){box.appendChild(el('div','empty','بنك أسئلة الصف ده لسه بيتجهز. لو الصف ده فيه أسئلة وماظهرتش، افتح التطبيق مرة وإنت معاك نت.'));return;}var qt=toks(text);var r=qa.map(function(x){return{x:x,s:score(qt,x.t,x.n),c:cover(qt,x.t)};}).filter(function(o){return o.s>=0.25;}).sort(function(a,b){return b.s-a.s;}).slice(0,5);if(!r.length){box.appendChild(el('div','empty','ملقتش السؤال ده في المنهج. جرّب تكتبه بكلمات تانية أو بكلمة أساسية واحدة (مثال: النيل).'));return;}var rest=r;var sure=r[0].s>=0.45&&r[0].c>=0.74;if(sure){showAnswer(r[0].x,box);rest=r.slice(1).filter(function(o){return o.s>=0.5&&o.c>=0.5;}).slice(0,3);}if(rest.length){box.appendChild(el('div','more',sure?'أسئلة قريبة:':'مش لاقي نفس السؤال بالظبط. تقصد سؤال من دول؟'));rest.forEach(function(o){var b=el('button','sug',o.x.q);b.onclick=function(){box.innerHTML='';showAnswer(o.x,box);$('q').value=o.x.q;};box.appendChild(b);});}}$('askBtn').onclick=ask;fetch('qa.json').then(function(r){return r.ok?r.json():[];}).then(function(j){qa=(j||[]).map(function(x){return{q:x.q,a:x.a,ref:x.ref||'',t:toks(x.q+' '+(x.k||'')),n:toks(x.q).length};});}).catch(function(){});var standalone=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone;var deferred=null;var UA=navigator.userAgent;var ios=/iphone|ipad|ipod/i.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1;var android=/android/i.test(UA);var inApp=/FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|; wv\)/i.test(UA);var born=Date.now();function install(then){if(!deferred)return false;deferred.prompt();if(deferred.userChoice)deferred.userChoice.then(function(c){if(c&&c.outcome==='accepted'){if(then)then();}else showHow();});deferred=null;return true;}function steps(a){return'<ol>'+a.map(function(t){return'<li>'+t+'</li>';}).join('')+'</ol>';}function openChrome(){return'<a class="gbtn" href="intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;end">🌐 افتح في جوجل كروم</a>';}function how(){var last='افتح التطبيق من <b>الأيقونة</b> واكتب الكود هناك';if(inApp)return'<p class="gwarn">إنت فاتح اللينك من جوه تطبيق تاني، ومن هنا مينفعش يتثبّت.</p>'+(ios?steps(['دوس على <b>⋯</b> فوق أو تحت','اختار <b>«فتح في Safari»</b>','ودوس هناك على «ثبّت التطبيق»']):(android?openChrome():'')+steps(['دوس على <b>⋮</b> أو <b>⋯</b> فوق','اختار <b>«فتح في المتصفح»</b>','ودوس هناك على «ثبّت التطبيق»']));if(ios)return'<p>الآيفون والآيباد بيتثبّتوا بالطريقة دي:</p>'+steps(['افتح اللينك من <b>Safari</b>','دوس على زرار المشاركة <b>⬆️</b>','اختار <b>«إضافة إلى الشاشة الرئيسية»</b>','دوس <b>«إضافة»</b>',last]);var p='<p>لو الزرار ما ثبّتش، اعمل كده:</p>';if(/SamsungBrowser/i.test(UA))return p+steps(['دوس على <b>≡</b> تحت','اختار <b>«إضافة الصفحة إلى»</b> وبعدها <b>«الشاشة الرئيسية»</b>',last]);if(/Firefox/i.test(UA))return p+(android?steps(['دوس على <b>⋮</b>','اختار <b>«تثبيت»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>',last]):steps(['افتح اللينك من <b>Chrome</b> أو <b>Edge</b>','ودوس هناك على «ثبّت التطبيق»']));if(android)return p+steps(['دوس على الـ٣ نقط <b>⋮</b> فوق','اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>','دوس <b>«تثبيت»</b>',last]);if(/Edg\//.test(UA))return p+steps(['دوس على <b>⋯</b> فوق','اختار <b>«التطبيقات»</b> وبعدها <b>«تثبيت هذا الموقع كتطبيق»</b>',last]);if(/Macintosh/.test(UA)&&!/Chrome/.test(UA))return p+steps(['من قائمة <b>«ملف»</b> فوق','اختار <b>«إضافة إلى Dock»</b>',last]);return p+steps(['دوس على علامة التثبيت في <b>آخر شريط العنوان</b> فوق','أو دوس <b>⋮</b> وابحث عن <b>«تثبيت»</b>',last]);}function showHow(){var h=$('gateHow');if(!h)return;h.innerHTML=how();h.className='gflash';if(h.scrollIntoView)h.scrollIntoView();}function tryInstall(){if(install(installed))return;if(!ios&&!inApp&&!/Firefox/i.test(UA)&&Date.now()-born<6000){var h=$('gateHow');h.className='gflash';h.innerHTML='<p>⏳ ثواني، بجهّز التثبيت…</p>';setTimeout(function(){if(deferred)h.innerHTML='<p><b>✅ جاهز، دوس «ثبّت التطبيق» تاني.</b></p>';else showHow();},6000-(Date.now()-born));return;}showHow();}function installed(){var g=$('gate');if(!g)return;g.innerHTML='<div class="gbox"><div class="gok">✅</div><h2>التطبيق اتثبّت</h2><p>اقفل الصفحة دي، ودوّر على الأيقونة دي في جهازك وافتح منها:</p><img src="app-192.png" alt=""><p><b>'+info[0]+'</b></p></div>';}function showGate(){if($('gate'))return;var g=el('div');g.id='gate';g.innerHTML='<div class="gbox"><img src="app-512.png" alt=""><h2>ثبّت التطبيق على جهازك</h2><p><b>'+info[0]+'</b></p>'+'<button class="gbtn" id="gateBtn">📲 ثبّت التطبيق</button><div id="gateHow"></div>'+'<button class="gskip" id="gateSkip">التطبيق متثبّت عندي أو مش عايز أثبّت ← كمّل</button></div>';document.body.appendChild(g);$('gateSkip').onclick=function(){g.parentNode.removeChild(g);};$('gateBtn').onclick=tryInstall;}if(!standalone){$('installTxt').textContent='دوس على الزرار، ولو ما ثبّتش هيظهر لك طريقة تانية.';$('installBtn').textContent='📲 ثبّت التطبيق';$('installBtn').classList.remove('hide');$('install').classList.remove('hide');window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;});$('installBtn').onclick=function(){if(install(installed))return;showGate();tryInstall();};window.addEventListener('appinstalled',function(){$('install').classList.add('hide');installed();});}function deviceId(){var d=null;try{d=localStorage.getItem('school-device');}catch(e){}if(!d){var A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=new Uint8Array(8),s='';crypto.getRandomValues(r);for(var i=0;i<8;i++){s+=A.charAt(r[i]%A.length);if(i===3)s+='-';}d=s;try{localStorage.setItem('school-device',d);}catch(e){}}return d;}var DEV=deviceId();var act=load('act',null);if(act&&(act.d!==DEV||!act.c))act=null;if(!standalone&&!act)showGate();if(act&&navigator.onLine!==false)post({a:'inst',g:G,d:DEV,i:standalone?1:0},function(){});var WHY={bad:'الكود ده مش صحيح. انسخه من رسالة مستر شريف زي ما هو (الحروف الكبيرة والصغيرة بتفرق).',off:'مستر شريف قفل التطبيق على الكود ده. كلّمه.',taken:'الكود ده متسجل على جهاز تاني. من الجهاز القديم دوس «📴 إلغاء تسجيل الجهاز»، أو اطلب من مستر شريف يحرر الجهاز.',old:'⏰ الكود خلص (الشهر خلص). اطلب كود جديد من مستر شريف بالزرار اللي تحت.',clock:'⏰ ساعة الموبايل مش مظبوطة. ظبّط التاريخ والوقت، أو اطلب كود جديد.'};function valid(){if(Date.now()<Date.parse('2027-01-20T23:59:59+02:00'))return true;return!!act&&Date.now()<act.until&&Date.now()>act.seen-6*3600000;}function lockMsg(t){$('lockMsg').textContent=t||'';}function digits(s){return String(s).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-0x06F0);}).replace(/\D/g,'');}function setWa(){var name=$('sname').value.trim();var txt='السلام عليكم يا مستر شريف'+(name?'، أنا '+name:'')+'\nعايز كود لتطبيق '+info[0];$('waBtn').href='https://wa.me/'+TEACHER_WA+'?text='+encodeURIComponent(txt);}function showLock(msg){if(!$('sname').value)$('sname').value=myName();setWa();$('lock').classList.remove('hide');lockMsg(msg);}function unlock(){$('lock').classList.add('hide');if(act&&act.n)setName(act.n);if(!myName())askName();flush();renderNews();renderExams();renderFeed();inbox();if(navigator.onLine)update(false);}function relock(why){if(valid())return;act=null;save('act',null);closeLesson();showLock(why);}function keep(c,j){act={d:DEV,c:c,n:j.n,until:Date.now()+j.left,seen:Date.now()};save('act',act);setName(j.n);}$('sname').oninput=setWa;function egPhone(s){var d=digits(s);if(/^00/.test(d))d=d.slice(2);if(/^01[0125]\d{8}$/.test(d))d='2'+d;return/^201[0125]\d{8}$/.test(d)?d:'';}try{$('sphone').value=localStorage.getItem('school-pphone')||'';}catch(e){}$('reqBtn').onclick=function(){var n=$('sname').value.replace(/\s+/g,' ').trim(),p=egPhone($('sphone').value);if(n.split(' ').length<3){lockMsg('اكتب اسم الطالب ثلاثي (٣ كلمات على الأقل).');$('sname').focus();return;}if(!p){lockMsg('اكتب رقم واتساب ولي الأمر صح (١١ رقم يبدأ بـ 01).');$('sphone').focus();return;}try{localStorage.setItem('school-pphone',$('sphone').value);}catch(e){}$('reqBtn').disabled=true;lockMsg('جاري إرسال الطلب…');post({a:'req',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,n:n,p:p,d:DEV},function(j){$('reqBtn').disabled=false;if(j&&j.ok){setName(n);lockMsg('✅ تم إرسال الطلب، في انتظار رد مستر شريف.');}else lockMsg(j&&j.e==='cap'?'اكتمل عدد الطلاب المسموح. اطلب من مدرسك يطلب الزيادة من مستر شريف.':j&&j.e==='bad'?'راجع الاسم والرقم.':'مفيش اتصال دلوقتي. افتح النت وجرّب تاني.');});};function findCode(text){var w=String(text||'').split(/\s+/);for(var i=0;i<w.length;i++){var c=w[i].replace(/[\u200e\u200f\u2066-\u2069]/g,'');if(/^[A-Za-z2-9#$%&*?!]{10,14}$/.test(c)&&/[A-Z]/.test(c)&&/[a-z]/.test(c)&&/[2-9]/.test(c)&&/[#$%&*?!]/.test(c))return c;}return'';}$('code').addEventListener('paste',function(e){var c=findCode(e.clipboardData&&e.clipboardData.getData('text'));if(c){e.preventDefault();$('code').value=c;lockMsg('');}});$('pasteBtn').onclick=function(){var no=function no(){lockMsg('دوس ضغطة طويلة على الخانة واختار «لصق».');$('code').focus();};if(!navigator.clipboard||!navigator.clipboard.readText){no();return;}navigator.clipboard.readText().then(function(text){var c=findCode(text);if(c){$('code').value=c;lockMsg('✅ اتلصق. دوس على الزرار اللي تحت.');}else lockMsg('مفيش كود منسوخ. انسخه من رسالة مستر شريف الأول.');},no);};$('actBtn').onclick=function(){var c=$('code').value.replace(/\s/g,'');if(c.length<8){lockMsg('اكتب الكود كله زي ما مستر شريف بعته.');return;}$('actBtn').disabled=true;lockMsg('جاري التأكد من الكود…');post({a:'use',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,c:c},function(j){$('actBtn').disabled=false;if(j&&j.ok){keep(c,j);$('code').value='';lockMsg('');unlock();}else lockMsg(j&&WHY[j.e]||'مفيش اتصال دلوقتي. افتح النت وجرّب تاني.');});};$('unregBtn').onclick=function(){if(!act){showLock();return;}if(!confirm('هتلغي تسجيل الجهاز ده؟ التطبيق هيتقفل هنا، والكود يشتغل على الموبايل الجديد.'))return;askPin('اكتب رقم ولي الأمر عشان تلغي تسجيل الجهاز',function(){closeExam();var c=act.c;post({a:'unreg',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,c:c},function(j){if(j&&j.ok){relock('✅ اتلغى تسجيل الجهاز ده. دخّل نفس الكود على الموبايل الجديد.');}else alert(j?'ما ينفعش تلغي من الجهاز ده.':'مفيش اتصال دلوقتي. افتح النت وجرّب تاني.');});});};function recheck(){if(!act||!navigator.onLine)return;var c=act.c;post({a:'use',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,c:c},function(j){if(!act||act.c!==c)return;if(j&&j.ok){keep(c,j);$('lock').classList.add('hide');}else if(j&&WHY[j.e])relock(WHY[j.e]);});}setInterval(function(){if(!act)return;if(!valid())relock(Date.now()<act.seen-6*3600000?WHY.clock:WHY.old);else if(Date.now()>act.seen){act.seen=Date.now();save('act',act);}},60000);function myName(){try{return localStorage.getItem(LS+'name')||localStorage.getItem('school-name')||'';}catch(e){return'x';}}function setName(n){try{localStorage.setItem(LS+'name',String(n).trim().slice(0,60));}catch(e){}}function askName(){$('nameCard').classList.remove('hide');window.scrollTo(0,0);}$('nmBtn').onclick=function(){if($('nm').value.trim().length<3){$('nm').focus();return;}setName($('nm').value);$('nameCard').classList.add('hide');};var sending=false;function flush(){if(sending||!TRACK_URL||navigator.onLine===false)return;var keys=[],i;try{for(i=0;i<localStorage.length;i++)if(/^trk[qp]:/.test(localStorage.key(i)))keys.push(localStorage.key(i));}catch(e){return;}sending=true;(function next(){var k=keys.shift();if(!k){sending=false;return;}var s=localStorage.getItem(k),r;try{r=JSON.parse(s);}catch(e){localStorage.removeItem(k);return next();}r.n=myName()||r.n;var x=new XMLHttpRequest();x.open('POST',TRACK_URL,true);x.setRequestHeader('Content-Type','text/plain;charset=utf-8');x.timeout=30000;x.onload=function(){try{if(JSON.parse(x.responseText).ok&&localStorage.getItem(k)===s)localStorage.removeItem(k);}catch(e){}next();};x.onerror=x.ontimeout=function(){sending=false;};x.send(JSON.stringify({a:k.indexOf('trkp:')===0?'parent':'save',r:r}));})();}window.addEventListener('online',flush);var exams=load('exams',[]);var asking=false;function post(body,done){var x=new XMLHttpRequest();x.open('POST',TRACK_URL,true);x.setRequestHeader('Content-Type','text/plain;charset=utf-8');x.timeout=40000;x.onload=function(){var j=null;try{j=JSON.parse(x.responseText);}catch(e){}done(j);};x.onerror=x.ontimeout=function(){done(null);};x.send(JSON.stringify(body));}function exName(x){return(x.kind==='hw'?'📚 واجب: ':'📝 امتحان: ')+x.title;}function findExam(id){return exams.filter(function(x){return x.id===id;})[0];}function renderExams(){var box=$('exams');box.innerHTML='';exams.slice().sort(function(a,b){return b.at-a.at;}).forEach(function(x){var fresh=!x.res&&!x.send;var b=el('button','exbtn'+(fresh?' new':''));b.appendChild(el('b',null,exName(x)));b.appendChild(el('span',null,x.res?'درجتك '+x.res.score+' من '+x.res.max+(x.res.pending?' (والمقالي لسه بيتصحح)':''):x.send?'⏳ اتحفظ، وهيتبعت أول ما النت يرجع':'👈 مستر شريف باعتلك '+x.n+' سؤال — دوس وحل'));b.onclick=function(){openExam(x.id);};box.appendChild(b);});renderTodo();}function renderTodo(){var box=$('todo'),n=exams.filter(function(x){return!x.res&&!x.send;}).length,nw=load('news',null);if(nw&&Date.now()-nw.at<=14*86400000&&(nw.lessons||[]).length+(nw.note?1:0))n++;box.innerHTML='';if(!n)return;var t=el('div','todo','📌 مطلوب منك');t.appendChild(el('i',null,ar(n)));box.appendChild(t);}var MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];function ar(n){return String(n).replace(/\d/g,function(d){return'٠١٢٣٤٥٦٧٨٩'.charAt(+d);});}function dayName(d){var x=new Date(d+'T12:00:00');return WD[x.getDay()]+' '+ar(x.getDate())+' '+MON[x.getMonth()];}function monName(m){return MON[+m.slice(5,7)-1]+' '+ar(m.slice(0,4));}function feedMonths(f){var out=[],paid=Object.keys(f.pays||{}).sort(),m=f.from;if(!m||!f.to)return paid;if(paid[0]&&paid[0]<m)m=paid[0];while(m<=f.to&&out.length<24){out.push(m);var y=+m.slice(0,4),k=+m.slice(5,7)+1;if(k>12){k=1;y++;}m=y+'-'+(k<10?'0':'')+k;}return out;}function attOf(x){return x.k?x.k.a:x.c?'p':'';}function chip(x){var a=attOf(x),t=a==='a'?'❌ غياب':a==='e'?'🙏 بعذر':x.k?x.k.n.split(' + ')[0]:x.c||'';var c=el('span','fdc',ar(dayName(x.d).split(' ').slice(1).join(' '))+': '+t);c.style.background=x.k&&x.k.c?x.k.c:'#eee';return c;}function renderFeed(){var box=$('feed'),f=load('feed',null);box.innerHTML='';if(!f||!f.ses)return;var b=el('button','exbtn fd');b.appendChild(el('b',null,'📊 متابعة مستر شريف: الحصص والغياب والفلوس'));var row=el('div','fdrow');f.ses.filter(function(x){return x.c;}).slice(0,4).forEach(function(x){row.appendChild(chip(x));});b.appendChild(row);b.onclick=openFeed;box.appendChild(b);}function openFeed(){var f=load('feed',null);if(!f)return;var body=sheet('📊 متابعة '+f.n);var card=el('div','card');var mk=new Date().toISOString().slice(0,7),here=0,gone=0;f.ses.forEach(function(x){if(x.d.slice(0,7)!==mk||!x.c)return;var a=attOf(x);if(a==='a'||a==='e')gone++;else here++;});card.appendChild(el('b',null,'👤 '+f.n+'، '+f.gn));card.appendChild(el('div',null,'📅 الشهر ده: حضر '+ar(here)+' حصة، وغاب '+ar(gone)));var hw=f.ses.filter(function(x){return x.hw;})[0];if(hw)card.appendChild(el('div',null,'📝 آخر واجب ('+dayName(hw.d)+'): '+hw.hw));if(f.at)card.appendChild(el('small',null,'آخر تحديث من مستر شريف: '+dayName(new Date(f.at).toISOString().slice(0,10))));body.appendChild(card);var mo=feedMonths(f);if(mo.length&&f.fee){var c2=el('div','card');c2.appendChild(el('b',null,'💰 الاشتراك ('+ar(f.fee)+' جنيه في الشهر)'));mo.slice().reverse().forEach(function(m){var paid=(f.pays||{})[m]||0,r=el('div','fdm');r.appendChild(el('span',null,monName(m)));r.appendChild(el('span',null,(f.ex||{})[m]?'🎁 معفي':paid>=f.fee?'✅ مدفوع':paid?'🟡 مدفوع '+ar(paid)+' من '+ar(f.fee):'⏳ لسه'));c2.appendChild(r);});body.appendChild(c2);}var c3=el('div','card');c3.appendChild(el('b',null,'📚 الحصص'));f.ses.forEach(function(x){if(!x.c&&!x.hw&&!x.l&&!x.q&&!x.sc)return;var s=el('div','fdses');if(x.k&&x.k.c)s.style.borderRightColor=x.k.c;s.appendChild(el('b',null,dayName(x.d)));var a=attOf(x);s.appendChild(el('div',null,a==='a'?'❌ غايب':a==='e'?'🙏 غايب بعذر':x.k?'✅ '+x.k.n:x.c?'✅ '+x.c:'⚪ مش متسجل'));if(x.late)s.appendChild(el('div',null,'⏰ اتأخر'));if(x.l)s.appendChild(el('small',null,'📖 الدرس: '+x.l));if(x.q)s.appendChild(el('div',null,'🎯 أسئلة الشاشة: '+ar(x.q[0])+' صح من '+ar(x.q[1])));if(x.sc)s.appendChild(el('div',null,'📝 درجة الامتحان: '+ar(x.sc[0])+' من '+ar(x.sc[1])));if(x.hw)s.appendChild(el('small',null,'🏠 الواجب: '+x.hw));c3.appendChild(s);});body.appendChild(c3);}function inbox(){if(!TRACK_URL||!act||asking||navigator.onLine===false)return;asking=true;sendAnswers(function(){post({a:'inbox',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,have:exams.filter(function(x){return x.qs;}).map(function(x){return x.id;})},function(j){asking=false;if(!j||!j.ok)return;if(j.news!==undefined){save('news',j.news);renderNews();}if(j.feed){save('feed',j.feed);renderFeed();}exams=j.exams.map(function(n){var o=findExam(n.id);if(o&&!n.res){n.qs=n.qs||o.qs;n.draft=o.draft;n.send=o.send;}return n;});save('exams',exams);renderExams();});});}function sendAnswers(done){var wait=exams.filter(function(x){return x.send&&!x.res;});(function next(){var x=wait.shift();if(!x)return done();post({a:'submit',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,id:x.id,n:myName(),ans:x.draft},function(j){if(j&&j.ok){x.res=j.res;delete x.send;delete x.qs;delete x.draft;}else if(j&&j.e==='gone')exams.splice(exams.indexOf(x),1);save('exams',exams);renderExams();if(!$('exam').classList.contains('hide')&&$('exam').getAttribute('data-id')===x.id&&x.res)openExam(x.id);next();});})();}function closeExam(){$('exam').classList.add('hide');renderExams();}function openExam(id){if(!myName()){askName();return;}var x=findExam(id);if(!x)return;var o=$('exam'),body=el('div','exbody');o.setAttribute('data-id',id);o.innerHTML='';var bar=el('div','vbar'),back=el('button',null,'➡ رجوع');back.onclick=closeExam;bar.appendChild(back);bar.appendChild(el('span',null,exName(x)));o.appendChild(bar);o.appendChild(body);if(x.res)showResult(x,body);else if(x.send)body.appendChild(el('div','card','✅ إجاباتك محفوظة، وهتتبعت لمستر شريف أول ما النت يرجع.'));else if(x.qs)showQuestions(x,body);else body.appendChild(el('div','card','افتح النت ودوس «تحديث الدروس» عشان الأسئلة تنزل.'));o.classList.remove('hide');o.scrollTop=0;}function showQuestions(x,body){x.draft=x.draft||[];var keep=function keep(){save('exams',exams);};body.appendChild(el('div','card','جاوب براحتك، وإجاباتك بتتحفظ وإنت بتكتب. لما تخلص دوس «سلّم» — وليك محاولة واحدة بس.'));x.qs.forEach(function(q,i){var c=el('div','card');c.appendChild(el('b',null,i+1+'. '+q.q));if(q.t==='e'){var t=el('textarea');t.rows=4;t.maxLength=1500;t.placeholder='اكتب إجابتك بأسلوبك…';t.value=x.draft[i]||'';t.oninput=function(){x.draft[i]=t.value;keep();};t.onpaste=t.ondrop=function(e){e.preventDefault();};c.appendChild(t);}else{var opts=q.t==='c'?q.o.map(function(s,k){return[s,k];}):[['صواب',true],['خطأ',false]];var btns=opts.map(function(op){var b=el('button','exopt'+(x.draft[i]===op[1]?' on':''),op[0]);b.onclick=function(){x.draft[i]=op[1];keep();btns.forEach(function(z){z.className='exopt';});b.className='exopt on';};c.appendChild(b);return b;});}body.appendChild(c);});var go=el('button','btn','✅ سلّم لمستر شريف');go.onclick=function(){var empty=x.qs.filter(function(q,i){var a=x.draft[i];return a===undefined||a===null||a==='';}).length;if(!confirm(empty?'فيه '+empty+' سؤال لسه ما جاوبتوش. تسلّم برضه؟':'متأكد إنك خلصت وعايز تسلّم؟'))return;for(var i=0;i<x.qs.length;i++)if(x.draft[i]===undefined)x.draft[i]=null;x.send=1;keep();openExam(x.id);if(TRACK_URL&&navigator.onLine!==false)sendAnswers(function(){});};body.appendChild(go);}function showResult(x,body){var r=x.res;body.appendChild(el('div','card exscore','🏆 درجتك '+r.score+' من '+r.max+(r.pending?' — والمقالي لسه بيتصحح، افتح تاني بعدين.':'')));r.items.forEach(function(q,i){var c=el('div','card'),mine=q.ans;c.appendChild(el('b',null,i+1+'. '+q.q));if(q.t==='c')mine=mine===null?'ما جاوبتش':q.o[mine];if(q.t==='t')mine=mine===null?'ما جاوبتش':mine?'صواب':'خطأ';c.appendChild(el('p',null,'إجابتك: '+(mine===''||mine===null?'ما جاوبتش':mine)));if(q.s===undefined)c.appendChild(el('div','exwait','⏳ مستني التصحيح'));else c.appendChild(el('div',q.s>=q.m?'exgood':'exbad',(q.s>=q.m?'✔ ':q.s?'◐ ':'✖ ')+q.s+' من '+q.m));if(q.t==='c'&&!q.s)c.appendChild(el('p',null,'الإجابة الصحيحة: '+q.o[q.right]));if(q.t==='t'&&!q.s)c.appendChild(el('p',null,'الإجابة الصحيحة: '+(q.right?'صواب':'خطأ')+(!q.right&&q.fix?' — '+q.fix:'')));if(q.note)c.appendChild(el('p',null,'💬 مستر شريف: '+q.note));if(q.pts&&q.pts.length)c.appendChild(window.ESSAY&&ESSAY.ansEl?ESSAY.ansEl(q.s?'💡 معلومة زيادة تعرفها:':'📖 الإجابة النموذجية:',q.pts,q.q):el('p',null,(q.s?'💡 معلومة زيادة تعرفها: ':'📖 الإجابة النموذجية: ')+q.pts.join(' • ')));body.appendChild(c);});}window.addEventListener('online',inbox);function renderNews(){var box=$('news'),n=load('news',null);box.innerHTML='';if(!n||Date.now()-n.at>14*86400000)return;var c=el('div','news');c.appendChild(el('b',null,'📣 مراجعة الحصة الجاية'));(n.lessons||[]).forEach(function(name){var l=list.filter(function(x){return x.name.replace(/\.html?$/i,'')===name;})[0];if(!l){c.appendChild(el('div',null,'📌 '+name));return;}var b=el('button','exopt','📌 '+name);b.onclick=function(){openLesson(l);};c.appendChild(b);});if(n.note)c.appendChild(el('div',null,n.note));box.appendChild(c);renderTodo();}var bank=null;var KIND={c:'اختيار',t:'صواب وخطأ',e:'مقالي'};function sheet(titleText){var o=$('exam'),body=el('div','exbody'),bar=el('div','vbar'),back=el('button',null,'➡ رجوع');o.setAttribute('data-id','parent');o.innerHTML='';back.onclick=closeExam;bar.appendChild(back);bar.appendChild(el('span',null,titleText));o.appendChild(bar);o.appendChild(body);o.classList.remove('hide');o.scrollTop=0;return body;}function button(body,text,fn,cls){var b=el('button',cls||'btn',text);b.onclick=fn;body.appendChild(b);return b;}function pinBox(c,hint){var i=el('input','pin');i.type='password';i.setAttribute('inputmode','numeric');i.maxLength=4;i.placeholder=hint;c.appendChild(i);return i;}function pin(){try{return localStorage.getItem('school-ppin')||'';}catch(e){return'';}}function askPin(why,next){var body=sheet('👨‍👩‍👦 ولي الأمر'),c=el('div','card'),msg=el('div','status');body.appendChild(c);if(!pin()){c.appendChild(el('b',null,'اعمل رقم سري لولي الأمر (٤ أرقام)'));c.appendChild(el('p',null,'عشان ابنك ما يشوفش الإجابات. ما تقولوش لحد.'));var a=pinBox(c,'الرقم'),b=pinBox(c,'اكتبه تاني');c.appendChild(msg);button(c,'حفظ',function(){var v=digits(a.value);if(v.length!==4||v!==digits(b.value)){msg.textContent='اكتب ٤ أرقام، ونفس الرقم في الخانتين.';return;}try{localStorage.setItem('school-ppin',v);}catch(e){}next();});return;}c.appendChild(el('b',null,why));var p=pinBox(c,'رقم ولي الأمر');c.appendChild(msg);button(c,'دخول',function(){if(digits(p.value)===pin())next();else msg.textContent='الرقم غلط.';});button(c,'نسيت الرقم؟',function(){var code=prompt('اطلب من مستر شريف كود جديد للطالب، واكتبه هنا:');if(!code)return;code=code.replace(/\s/g,'');if(act&&code===act.c){msg.textContent='ده الكود القديم. اطلب من مستر شريف كود جديد.';return;}msg.textContent='جاري التأكد…';post({a:'use',g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,c:code},function(j){if(!j||!j.ok){msg.textContent=j&&WHY[j.e]||'مفيش اتصال دلوقتي.';return;}keep(code,j);try{localStorage.removeItem('school-ppin');}catch(e){}askPin(why,next);});},'exopt');}function openParent(){if(!myName()){askName();return;}var cur=load('pex',null);if(!cur){askPin('اكتب رقم ولي الأمر',setupParent);return;}if(cur.done){askPin('ابنك خلّص. اكتب رقم ولي الأمر عشان تصحح',function(){gradeParent(cur);});return;}var body=sheet('👨‍👩‍👦 امتحان ولي الأمر');body.appendChild(el('div','card','فيه امتحان لسه ما خلصش.'));button(body,'✍️ كمّل الحل',function(){solveParent(cur);});button(body,'🗑️ إلغاء الامتحان (ولي الأمر)',function(){askPin('اكتب رقم ولي الأمر عشان تلغي',function(){save('pex',null);setupParent();});},'exopt');}$('parentBtn').onclick=openParent;/* امتحان ولي الأمر: بيتولّد امتحان كامل فورًا بمواصفات ورقة الامتحان (paper27.js) من غير ما نسأله عن أي إعدادات */
var PB={},PQB=null;
function dr(m){return m==1?'درجة':m==2?'درجتان':m<=10?arn(m)+' درجات':arn(m)+' درجة';}function arn(n){return String(n).replace(/\d/g,function(d){return'٠١٢٣٤٥٦٧٨٩'.charAt(+d);});}
function paperEnv(cb){var done=false;function fin(ok){if(done)return;done=true;cb(ok);}
function withP(f){if(window.PAPER27&&PAPER27.mapPick)return f();var s=document.createElement('script');s.src='../paper27.js';s.onload=f;s.onerror=function(){fin(false);};document.head.appendChild(s);}
withP(function(){if(!window.PAPER27||!PAPER27.has(G))return fin(false);
var qb=PQB?Promise.resolve(PQB):fetch('qbank.json').then(function(r){if(!r.ok)throw new Error('qb');return r.json();});
qb.then(function(j){PQB=j;var ms=(PAPER27.MAPS||{})[G]||[],n=ms.length;if(!n)return fin(true);
ms.forEach(function(m){if(PB[m]){if(!--n)fin(true);return;}fetch('../teacher/maps/'+m+'.svg').then(function(r){return r.ok?r.text():'';}).then(function(t){var b=t&&PAPER27.mapBase(t);if(b)PB[m]=b;if(!--n)fin(true);}).catch(function(){if(!--n)fin(true);});});
}).catch(function(){fin(false);});});}
function setupParent(){var body=sheet('👨‍👩‍👦 امتحان جديد');autoParent(body);}
function autoParent(body){body.appendChild(el('div','card','⏳ بجهّز الامتحان…'));
paperEnv(function(ok){if(ok){var hist=load('phist',[]),avoid={},n=0,i,have=0,k,p=null;for(i=0;i<hist.length;i++)avoid[hist[i]]=++n;for(k in PB)have++;
try{p=PAPER27.make(PQB,G,{avoid:avoid,maps:PB,noMap:!have});}catch(e){p=null;}
if(p&&p.qs&&p.total){save('phist',hist.concat(p.keys||[]).slice(-600));var cur={id:Date.now().toString(36),title:(p.grade?p.grade+' — ':'')+'امتحان كامل ('+arn(p.total)+' درجة)',paper:p,qs:[],ans:[],fix:[]};save('pex',cur);solveParent(cur);return;}}
oldAuto(body);});}
function oldAuto(body){function go(){var qs=pickAuto(bank,G==='s1'?15:20,'m');if(!qs.length){chooseParent(sheet('👨‍👩‍👦 امتحان جديد'));return;}var cur={id:Date.now().toString(36),title:'امتحان كامل ('+arn(qs.length)+' سؤال)',qs:qs,ans:[]};save('pex',cur);solveParent(cur);}
if(bank)return go();fetch('../teacher/bank/'+G+'.json').then(function(r){if(!r.ok)throw new Error('bank');return r.json();}).then(function(j){bank=j;go();}).catch(function(){body.innerHTML='';body.appendChild(el('div','card','افتح النت أول مرة عشان الأسئلة تنزل.'));});}
function paperMap(c,pt){if(!pt.map||!PB[pt.map.m])return;var mb=el('div');mb.style.cssText='text-align:center;margin:8px 0;position:-webkit-sticky;position:sticky;top:0;z-index:3;background:#fff;padding:4px 0;box-shadow:0 4px 8px rgba(0,0,0,.12)';mb.innerHTML=PAPER27.mapSvg(PB[pt.map.m],pt.map,760);c.appendChild(mb);var sv=mb.querySelector('svg'),vb=pt.map.vb;if(sv){sv.style.maxWidth='100%';sv.style.width=Math.max(150,Math.min((c.clientWidth||340)-24,(window.innerHeight||700)*((window.innerWidth||0)>=900?0.5:0.34)*vb[2]/vb[3],760))+'px';}}
function solvePaper(cur){paperEnv(function(){var P=cur.paper,body=sheet('✍️ حل الامتحان'),keep=function(){save('pex',cur);},idx=0;
body.appendChild(el('div','card','جاوب لوحدك من غير ما تبص في الدرس. '+(P.time?'الزمن: '+P.time+' • ':'')+'الدرجة: '+arn(P.total)+'. ولما تخلص دوس «خلصت».'));
P.qs.forEach(function(q){q.parts.forEach(function(pt,pi){var c=el('div','card');c.appendChild(el('b',null,(pi?'':q.t+' ('+dr(q.m)+')\n')+'('+pt.p+') '+pt.h));c.firstChild.style.whiteSpace='pre-line';body.appendChild(c);paperMap(c,pt);
pt.it.forEach(function(it){var i=idx++,w=el('div');w.style.cssText='margin:10px 0 0;padding-top:8px;border-top:1px solid #eee';w.appendChild(el('b',null,arn(i+1)+') '+it.t+(it.m>1?' ('+arn(it.m)+' درجتين)':'')));
if(it.k==='e'){var ta=el('textarea');ta.rows=4;ta.maxLength=1500;ta.placeholder='اكتب إجابتك بأسلوبك…';ta.value=cur.ans[i]||'';ta.oninput=function(){cur.ans[i]=ta.value;keep();};ta.onpaste=ta.ondrop=function(e){e.preventDefault();};w.appendChild(ta);}
else if(it.k==='m'){radio(w,'a'+i,it.o.map(function(x,k){return[k,x];}),cur.ans[i],function(v){cur.ans[i]=v;keep();});}
else{var fx=el('textarea');fx.rows=2;fx.maxLength=400;fx.placeholder='صوّب الخطأ (لو العبارة خطأ)';fx.value=(cur.fix||[])[i]||'';fx.style.display=cur.ans[i]===false?'block':'none';fx.oninput=function(){cur.fix=cur.fix||[];cur.fix[i]=fx.value;keep();};
radio(w,'a'+i,[[true,'✓ صواب'],[false,'✗ خطأ']],cur.ans[i],function(v){cur.ans[i]=v;keep();fx.style.display=v===false?'block':'none';});w.appendChild(fx);}
c.appendChild(w);});});});
button(body,'✅ خلصت',function(){if(!confirm('متأكد إنك خلصت؟ مش هتعرف تغيّر بعدها.'))return;cur.done=1;keep();askPin('برافو! سلّم التليفون لولي الأمر',function(){gradeParent(cur);});});});}
function gradePaper(cur){paperEnv(function(){var P=cur.paper,body=sheet('✔ تصحيح ولي الأمر'),marks=[],msg=el('div','status'),idx=0,max=0;
body.appendChild(el('div','card','الاختيار من متعدد والصواب والخطأ اتصححوا لوحدهم. المقالي صححه إنت: «إجابة صحيحة» تاخد الدرجة كاملة، و«إجابة ناقصة» نص الدرجة (في الأسئلة اللي بدرجتين)، و«إجابة خاطئة» صفر. لو كتب المعنى صح ولو بأسلوبه تبقى صحيحة.'));
P.qs.forEach(function(q){q.parts.forEach(function(pt){var c=el('div','card');c.appendChild(el('b',null,q.t+' — ('+pt.p+')'));body.appendChild(c);paperMap(c,pt);
pt.it.forEach(function(it){var i=idx++,a=cur.ans[i],w=el('div');max+=it.m;w.style.cssText='margin:10px 0 0;padding-top:8px;border-top:1px solid #eee';w.appendChild(el('b',null,arn(i+1)+') '+it.t));
if(it.k==='m'){var rm=a===it.ci;marks[i]=rm?it.m:0;w.appendChild(el('p',null,'إجابته: '+(a===undefined?'ما جاوبش':it.o[a])));w.appendChild(el('div',rm?'exgood':'exbad',rm?'✔ صح':'✖ غلط'));if(!rm)w.appendChild(el('p',null,'الصح: '+it.o[it.ci]));}
else if(it.k==='t'){var tr=!!it.a,rt=a===tr;marks[i]=rt?it.m:0;w.appendChild(el('p',null,'إجابته: '+(a===undefined?'ما جاوبش':a?'صواب':'خطأ')+(a===false&&(cur.fix||[])[i]?' — تصويبه: '+cur.fix[i]:'')));w.appendChild(el('div',rt?'exgood':'exbad',rt?'✔ صح':'✖ غلط'));if(!rt)w.appendChild(el('p',null,'الصح: '+(tr?'صواب':'خطأ'+(it.c?' — '+it.c:''))));}
else{w.appendChild(el('p',null,'إجابته: '+(a&&String(a).trim()?a:'ما جاوبش')));w.appendChild(window.ESSAY&&ESSAY.ansEl?ESSAY.ansEl('📖 الإجابة النموذجية:',it.p,it.t):el('p',null,'📖 الإجابة النموذجية: '+(it.p||[]).join(' • ')));
if(!a||!String(a).trim())marks[i]=0;else{var ops=[[it.m,'✔ إجابة صحيحة (١٠٠٪)']];if(it.m>1)ops.push([it.m/2,'◐ إجابة ناقصة (٥٠٪)']);ops.push([0,'✖ إجابة خاطئة (٠٪)']);radio(w,'m'+i,ops,undefined,function(v){marks[i]=v;});}}
c.appendChild(w);});});});
body.appendChild(msg);
button(body,'🏆 اعتمد النتيجة',function(){var score=0,i;for(i=0;i<idx;i++){if(marks[i]===undefined){msg.textContent='صحح السؤال رقم '+arn(i+1)+' الأول.';return;}score+=marks[i];}
var r={id:cur.id,g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,n:myName(),title:cur.title,score:score,max:max,at:Date.now()};try{localStorage.setItem('trkp:'+cur.id,JSON.stringify(r));}catch(e){}save('pex',null);flush();
var end=sheet('🏆 النتيجة');end.appendChild(el('div','card exscore','النتيجة: '+score+' من '+max+(max?' ('+Math.round(score*100/max)+'٪)':'')));end.appendChild(el('div','card',(score>=max*0.85?'🌟 ممتاز! شجّعه.':score>=max*0.6?'👍 كويس، راجعوا الأسئلة اللي غلط فيها.':'💪 محتاج يذاكر الجزء ده تاني، وهيبقى أحسن.')+' النتيجة هتوصل لمستر شريف.'));button(end,'تمام',closeExam);});});}
function radio(box,name,items,value,change){var btns=items.map(function(it){var b=el('button','exopt'+(it[0]===value?' on':''),it[1]);b.onclick=function(){btns.forEach(function(z){z.className='exopt';});b.className='exopt on';change(it[0]);};box.appendChild(b);return b;});}function check(box,text,on,change){var l=el('label','chk'),i=el('input');i.type='checkbox';i.checked=on;i.onchange=function(){change(i.checked);};l.appendChild(i);l.appendChild(document.createTextNode(' '+text));box.appendChild(l);}function chooseParent(body){var s={scope:'l',lessons:{},unit:0,way:'auto',n:10,lvl:'m',picked:{}};var c1=el('div','card'),scopeBox=el('div'),c2=el('div','card'),wayBox=el('div'),msg=el('div','status');c1.appendChild(el('b',null,'١) هتمتحنه في إيه؟'));radio(c1,'scope',[['l','دروس أختارها'],['u','وحدة كاملة'],['a','المنهج كله']],s.scope,function(v){s.scope=v;s.picked={};drawScope();});c1.appendChild(scopeBox);c2.appendChild(el('b',null,'٢) الأسئلة'));radio(c2,'way',[['auto','التطبيق يختار'],['me','أختار الأسئلة بنفسي']],s.way,function(v){s.way=v;drawWay();});c2.appendChild(wayBox);body.appendChild(c1);body.appendChild(c2);body.appendChild(msg);function unitOf(l){return+String(l.t).split('.')[0]||0;}function chosen(){return bank.filter(function(l,i){return s.scope==='a'||(s.scope==='u'?unitOf(l)===s.unit:!!s.lessons[i]);});}function drawScope(){scopeBox.innerHTML='';if(s.scope==='l')bank.forEach(function(l,i){check(scopeBox,l.t,!!s.lessons[i],function(v){if(v)s.lessons[i]=1;else delete s.lessons[i];drawWay();});});if(s.scope==='u'){var units=[];bank.forEach(function(l){if(units.indexOf(unitOf(l))<0)units.push(unitOf(l));});radio(scopeBox,'unit',units.map(function(u){return[u,UNITS[u]||'الوحدة '+u];}),s.unit,function(v){s.unit=v;drawWay();});}drawWay();}function drawWay(){wayBox.innerHTML='';if(s.way==='auto'){wayBox.appendChild(el('p',null,'كام سؤال؟'));radio(wayBox,'n',[[5,'٥ أسئلة'],[10,'١٠ أسئلة'],[20,'٢٠ سؤال']],s.n,function(v){s.n=v;});wayBox.appendChild(el('p',null,'مستوى الامتحان؟'));radio(wayBox,'lvl',[['e','😊 سهل'],['m','🙂 متوسط'],['h','💪 صعب']],s.lvl,function(v){s.lvl=v;});return;}var ls=chosen();if(!ls.length){wayBox.appendChild(el('p',null,'اختار الدروس الأول.'));return;}ls.forEach(function(l){var d=el('details'),made=false;d.appendChild(el('summary',null,'📂 '+l.t));var draw=function draw(){if(made)return;made=true;l.q.forEach(function(q,k){if(isDate(q))return;var key=l.t+'|'+k;check(d,'('+KIND[q[0]]+') '+q[1],!!s.picked[key],function(v){if(v)s.picked[key]=q;else delete s.picked[key];});});};d.firstChild.onclick=draw;d.ontoggle=draw;wayBox.appendChild(d);});}drawScope();button(body,'▶ ابدأ، وادّي التليفون لابنك',function(){var ls=chosen(),qs=[];if(!ls.length){msg.textContent='اختار الدروس أو الوحدة الأول.';return;}if(s.way==='me')qs=Object.keys(s.picked).filter(function(k){return ls.some(function(l){return k.indexOf(l.t+'|')===0;});}).map(function(k){return s.picked[k];});else qs=pickAuto(ls,s.n,s.lvl);if(!qs.length){msg.textContent='اختار أسئلة الأول.';return;}var cur={id:Date.now().toString(36),title:(s.way==='auto'?({e:'(سهل) ',m:'(متوسط) ',h:'(صعب) '})[s.lvl]:'')+(s.scope==='a'?'المنهج كله':s.scope==='u'?UNITS[s.unit]||'الوحدة '+s.unit:ls.length===1?ls[0].t:ls.length+' دروس'),qs:qs,ans:[]};save('pex',cur);solveParent(cur);});}function mix(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}function dg(x){return String(x==null?'':x).replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-1632);});}function yrQ(k,t,a){t=dg(t);a=dg(a);var Y=/\d{1,4}\s*(م|ق\s?\.?\s?م|هـ)(?![ء-ي])/;if(/(في|فى) (اي|أي|اى|أى) (سنة|سنه|عام)|(سنة|سنه|عام) كام|(^|[^ء-ي])(متى|متي)([^ء-ي]|$)|كم سنة|ما (تاريخ|سنة|عام) /.test(t))return true;if(k==='t')return /(عام|سنة|سنه)\s*\d{3,4}/.test(t)||/\d{3,4}\s*(م|ق\s?\.?\s?م|هـ)(?![ء-ي])/.test(t);if(k==='c')return(Y.test(a)&&a.replace(/[\d\s.()مقهـ]/g,'').length<6)||(/^\D{0,3}\d{1,4}\D{0,3}$/.test(a)&&/عام|سنة|سنه|تاريخ/.test(t));if(k==='e')return /\d/.test(a)&&a.replace(/[\d\s.،()]|عام|سنة|ق\.?\s?م|هـ|م(?![ء-ي])/g,'').length<6;return false;}function roteQ(q){var t=dg(q[1]),a=dg(q[0]==='c'?(q[2]||[])[q[3]]:q[0]==='e'?[].concat(q[2]||[]).join(' '):'');return /(المادة|مادة)\s*(رقم\s*)?\d|رقم\s*\d|(القانون|القرار) رقم/.test(t+' '+a)||(/اتفاقي|معاهد|مؤتمر|قانون|دستور|مادة/.test(t)&&/\d/.test(a)&&a.replace(/[\d\s.،()\-]|عام|سنة|سنه|رقم|م(?![ء-ي])|هـ/g,'').length<8);}function isDate(q){return roteQ(q)||yrQ(q[0],q[1],q[0]==='c'?(q[2]||[])[q[3]]:q[0]==='e'?[].concat(q[2]||[]).join(' '):'');}function hardOf(q){var t=q[1]||'';return /تفسر|علل|فسر|لماذا|قارن|دلل|برهن|ماذا يحدث|ماذا لو|النتائج|ترتب|العلاقة|العلاقه|استنتج|الفرق|أوجه|اوجه/.test(t)?2:/المقصود|عرّف|عرف|ما معنى|اذكر|من هو|ما اسم/.test(t)?0:1;}function szOf(q){return String(q[1]).length+(q[0]==='e'?[].concat(q[2]||[]).join(' ').length:0);}function ord(a,f,sg){return a.map(function(q){return[sg*f(q)*(0.7+Math.random()*0.6),q];}).sort(function(x,y){return x[0]-y[0];}).map(function(x){return x[1];});}function pickAuto(ls,n,lv){var all={c:[],t:[],e:[]};var seen={};ls.forEach(function(l){l.q.forEach(function(q){if(all[q[0]]&&!isDate(q)&&!seen[q[0]+q[1]]){seen[q[0]+q[1]]=1;all[q[0]].push(q);}});});var c=mix(all.c),tf=mix(all.t),e=mix(all.e),R=[0.4,0.3];if(lv==='m')e=ord(e,function(q){return hardOf(q)+1;},-1);if(lv==='e'||lv==='h'){var sg=lv==='e'?1:-1;c=ord(c,szOf,sg);tf=ord(tf,szOf,sg);e=ord(e,function(q){return hardOf(q)*1000+szOf(q);},sg);R=lv==='e'?[0.5,0.4]:[0.25,0.15];}var res=c.splice(0,Math.round(n*R[0])).concat(tf.splice(0,Math.round(n*R[1])));res=res.concat(e.splice(0,n-res.length));return res.concat(mix(c.concat(tf,e)).slice(0,n-res.length));}function solveParent(cur){if(cur.paper)return solvePaper(cur);var body=sheet('✍️ حل الأسئلة');var keep=function keep(){save('pex',cur);};body.appendChild(el('div','card','جاوب لوحدك من غير ما تبص في الدرس. ولما تخلص دوس «خلصت».'));cur.qs.forEach(function(q,i){var c=el('div','card');c.appendChild(el('b',null,i+1+'. '+q[1]));if(q[0]==='e'){var ta=el('textarea');ta.rows=4;ta.maxLength=1500;ta.placeholder='اكتب إجابتك بأسلوبك…';ta.value=cur.ans[i]||'';ta.oninput=function(){cur.ans[i]=ta.value;keep();};ta.onpaste=ta.ondrop=function(e){e.preventDefault();};c.appendChild(ta);}else{var opts=q[0]==='c'?q[2].map(function(x,k){return[k,x];}):[[true,'صواب'],[false,'خطأ']];radio(c,'a'+i,opts,cur.ans[i],function(v){cur.ans[i]=v;keep();});}body.appendChild(c);});button(body,'✅ خلصت',function(){if(!confirm('متأكد إنك خلصت؟ مش هتعرف تغيّر بعدها.'))return;cur.done=1;keep();askPin('برافو! سلّم التليفون لولي الأمر',function(){gradeParent(cur);});});}function said(q,a){if(a===undefined||a===null||a==='')return'ما جاوبش';return q[0]==='c'?q[2][a]:q[0]==='t'?a?'صواب':'خطأ':a;}function gradeParent(cur){if(cur.paper)return gradePaper(cur);var body=sheet('✔ تصحيح ولي الأمر'),marks=[],msg=el('div','status');body.appendChild(el('div','card','الاختياري والصواب والخطأ اتصححوا لوحدهم. المقالي صححه إنت: «إجابة صحيحة» تاخد الدرجة كاملة، و«إجابة ناقصة» نص الدرجة، و«إجابة خاطئة» صفر. لو كتب المعنى صح ولو بأسلوبه تبقى صحيحة.'));cur.qs.forEach(function(q,i){var c=el('div','card');c.appendChild(el('b',null,i+1+'. '+q[1]));c.appendChild(el('p',null,'إجابته: '+said(q,cur.ans[i])));if(q[0]==='e'){c.appendChild(window.ESSAY&&ESSAY.ansEl?ESSAY.ansEl('📖 الإجابة النموذجية:',q[2],q[1]):el('p',null,'📖 الإجابة النموذجية: '+q[2].join(' • ')));if(!cur.ans[i]||!String(cur.ans[i]).trim())marks[i]=0;else radio(c,'m'+i,[[2,'✔ إجابة صحيحة (١٠٠٪)'],[1,'◐ إجابة ناقصة (٥٠٪)'],[0,'✖ إجابة خاطئة (٠٪)']],undefined,function(v){marks[i]=v;});}else{var right=q[0]==='c'?cur.ans[i]===q[3]:cur.ans[i]===q[2];marks[i]=right?1:0;c.appendChild(el('div',right?'exgood':'exbad',right?'✔ صح':'✖ غلط'));if(!right)c.appendChild(el('p',null,'الصح: '+(q[0]==='c'?q[2][q[3]]:q[2]?'صواب':'خطأ'+(q[3]?' — '+q[3]:''))));}body.appendChild(c);});body.appendChild(msg);button(body,'🏆 اعتمد النتيجة',function(){var score=0,max=0;for(var i=0;i<cur.qs.length;i++){if(marks[i]===undefined){msg.textContent='صحح السؤال رقم '+(i+1)+' الأول.';return;}score+=marks[i];max+=cur.qs[i][0]==='e'?2:1;}var r={id:cur.id,g:(window.TENANT_ID?window.TENANT_ID+"~":"")+G,d:DEV,n:myName(),title:cur.title,score:score,max:max,at:Date.now()};try{localStorage.setItem('trkp:'+cur.id,JSON.stringify(r));}catch(e){}save('pex',null);flush();var end=sheet('🏆 النتيجة');end.appendChild(el('div','card exscore','النتيجة: '+score+' من '+max+(max?' ('+Math.round(score*100/max)+'٪)':'')));end.appendChild(el('div','card',(score>=max*0.85?'🌟 ممتاز! شجّعه.':score>=max*0.6?'👍 كويس، راجعوا الأسئلة اللي غلط فيها.':'💪 محتاج يذاكر الجزء ده تاني، وهيبقى أحسن.')+' النتيجة هتوصل لمستر شريف.'));button(end,'تمام',closeExam);});}window.SCHOOL_RENDER=render;render();if(window.caches&&list.length){caches.open(CACHE).then(function(c){return Promise.all(list.map(function(l){return c.match(lessonUrl(l.name)).then(function(m){if(!m)l.ok=false;});}));}).then(render).catch(function(){});}if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(function(){});}if(valid()){unlock();recheck();}else if(act){showLock(WHY.old);recheck();}else showLock();})();
(function(){var s=document.createElement('script');s.src='../qb.js';document.body.appendChild(s);var s2=document.createElement('script');s2.src='../sum.js';document.body.appendChild(s2);var s3=document.createElement('script');s3.src='../extra.js';document.body.appendChild(s3);var sg=document.createElement('script');sg.src='../gov.js';document.body.appendChild(sg);var sh=document.createElement('script');sh.src='../home.js';document.body.appendChild(sh);var s4=document.createElement('script');s4.src='../version.js';document.body.appendChild(s4);var s5=document.createElement('script');s5.src='../guard.js';document.body.appendChild(s5);var s6=document.createElement('script');s6.src='../moe-st.js';document.body.appendChild(s6);})();
;(function(){if(window.ESSAY)return;var s=document.createElement('script');s.src='../teacher/essay.js';document.head.appendChild(s);})();
