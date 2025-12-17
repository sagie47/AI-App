declare module "robots-parser" {
  type RobotsParser = (robotsUrl: string, robotsBody: string) => {
    isAllowed: (url: string, userAgent?: string) => boolean | undefined;
    isDisallowed: (url: string, userAgent?: string) => boolean | undefined;
    getCrawlDelay?: (userAgent?: string) => number | undefined;
  };
  const robotsParser: RobotsParser;
  export default robotsParser;
}
