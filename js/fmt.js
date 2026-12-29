/**
 * fmt.js — LaborPro 共用格式化工具
 */
(function attachLaborFormatters() {
  "use strict";

  function fmt(number) {
    if (number == null || isNaN(number)) return "—";
    return "NT$ " + Math.round(number).toLocaleString("zh-TW");
  }

  function fmtNum(number) {
    if (number == null || isNaN(number)) return "—";
    return Math.round(number).toLocaleString("zh-TW");
  }

  function fmtPercent(number, decimals) {
    if (number == null || isNaN(number)) return "—";
    return (number * 100).toFixed(decimals == null ? 1 : decimals) + "%";
  }

  function fmtTenure(years, months, days) {
    var parts = [];
    if (years) parts.push(years + " 年");
    if (months) parts.push(months + " 個月");
    if (days) parts.push(days + " 天");
    return parts.join(" ") || "0 天";
  }

  function fmtDate(dateString) {
    if (!dateString) return "—";
    var parse = (
      window.LaborPro &&
      typeof window.LaborPro.parseDateTW === "function"
    )
      ? window.LaborPro.parseDateTW
      : function parseFallback(value) { return new Date(value); };
    var date = parse(dateString);
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "—";
    return date.getFullYear() + "/" + (date.getMonth() + 1) + "/" + date.getDate();
  }

  window.LaborPro = window.LaborPro || {};
  window.LaborPro.fmt = fmt;
  window.LaborPro.fmtNum = fmtNum;
  window.LaborPro.fmtPercent = fmtPercent;
  window.LaborPro.fmtTenure = fmtTenure;
  window.LaborPro.fmtDate = fmtDate;
})();
