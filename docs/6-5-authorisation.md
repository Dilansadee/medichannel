### 6.5 Authorisation

URL rules in SecurityConfig allow each prefix only for its roles (see section 5.1). Services then check ownership. The Next.js role pages also redirect the wrong role on the server. Test cases T-17 and T-18 show a patient being blocked from a manager page and from the manager API (HTTP 403). Test case T-19 shows a call without a token being refused (HTTP 401).
