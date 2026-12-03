### 5.4 Pagination and caching

Long lists such as the audit log are returned in pages. Public, rarely changing GET responses under /api/public get Cache-Control: public, max-age=60. The session list is excluded from that cache because seats left must be correct. Every other /api response is sent with Cache-Control: no-store. This is done by one filter, CacheHeaderFilter. Response compression is enabled for JSON, HTML, CSS and JavaScript above 1 KB.
