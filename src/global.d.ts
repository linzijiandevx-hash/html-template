declare interface JQuery {
  localize(): () => any;
}

declare module 'jquery-i18next' {
  export function init( ...args: any[] ): any;
}

declare module '*.css?url' {
  const href: string;
  export default href;
}
