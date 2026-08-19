import { Points } from './units';

export interface PageConfiguration {
  trimWidth: Points;
  trimHeight: Points;
  marginTop: Points;
  marginBottom: Points;
  marginInner: Points;
  marginOuter: Points;
  bleed: Points;
  columns: number;
  gutterWidth: Points;
  headerHeight: Points;
  footerHeight: Points;
}
