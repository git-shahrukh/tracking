import { useCallback, useEffect, useId, useMemo, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { Minus, Plus } from "lucide-react-native";
import type { AdminMapProps } from "./AdminMap.types";
import { GOA_CENTER } from "@/features/admin/utils/mapUtils";

const EMPTY_ROUTES: NonNullable<AdminMapProps["routes"]> = [];
const EMPTY_IDS: NonNullable<AdminMapProps["visibleIds"]> = [];
const EMPTY_LOCATIONS: NonNullable<AdminMapProps["liveLocations"]> = [];
const EMPTY_USERS: NonNullable<AdminMapProps["users"]> = [];
const EMPTY_PLAYBACK_POINTS: NonNullable<AdminMapProps["playbackPoints"]> = [];
type MapViewState = { center: [number, number]; zoom: number; fitKey: string };
const mapViewStates = new Map<string, MapViewState>();

export function AdminMap({ routes = EMPTY_ROUTES, visibleIds = EMPTY_IDS, liveLocations = EMPTY_LOCATIONS, users = EMPTY_USERS, selectedLiveIds = EMPTY_IDS, onSelectLive, playbackPoints = EMPTY_PLAYBACK_POINTS, playbackIndex = 0, fitKey = visibleIds.join("|"), height = 390 }: AdminMapProps) {
  const instanceId = useId();
  const mapViewKey = `${instanceId}|${fitKey}`;
  const visibleIdSet = useMemo(() => new Set(visibleIds), [visibleIds]);
  const selectedLiveIdSet = useMemo(() => new Set(selectedLiveIds), [selectedLiveIds]);
  const visibleRoutes = useMemo(() => routes.filter((route) => visibleIdSet.has(route.user.id)), [routes, visibleIdSet]);
  const visibleLocations = useMemo(
    () => liveLocations.filter((location) => !selectedLiveIdSet.size || selectedLiveIdSet.has(location.userId)),
    [liveLocations, selectedLiveIdSet],
  );
  const webViewRef = useRef<WebView | null>(null);
  const html = useMemo(
    () => createMapHtml(visibleRoutes, visibleLocations, users, playbackPoints, mapViewKey, mapViewStates.get(mapViewKey) ?? null),
    [visibleRoutes, visibleLocations, users, playbackPoints, mapViewKey],
  );
  const zoom = (direction: "in" | "out") => webViewRef.current?.injectJavaScript(`window.adminMapZoom&&window.adminMapZoom('${direction}');true;`);
  const setPlaybackIndex = useCallback(() => webViewRef.current?.injectJavaScript(`window.setPlaybackIndex&&window.setPlaybackIndex(${playbackIndex});true;`), [playbackIndex]);

  useEffect(() => { setPlaybackIndex(); }, [setPlaybackIndex, html]);

  return (
    <View style={[styles.frame, { height }]}>
      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html, baseUrl: "https://www.openstreetmap.org/" }}
        javaScriptEnabled
        domStorageEnabled
        nestedScrollEnabled
        onLoadEnd={setPlaybackIndex}
        onMessage={(event) => {
          try {
            const message = JSON.parse(event.nativeEvent.data) as { type?: string; userId?: string; center?: [number, number]; zoom?: number; fitKey?: string };
            if (message.type === "select-live-user" && message.userId) onSelectLive?.(message.userId);
            if (message.type === "map-view" && message.center && Number.isFinite(message.zoom) && message.fitKey) {
              mapViewStates.set(message.fitKey, { center: message.center, zoom: message.zoom!, fitKey: message.fitKey });
            }
          } catch {
            // Ignore messages that are not map selection events.
          }
        }}
        style={styles.webView}
      />
      <View style={styles.zoomControls}>
        <Pressable accessibilityRole="button" accessibilityLabel="Zoom in" onPress={() => zoom("in")} style={styles.zoomButton}><Plus size={19} color="#24424B" /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Zoom out" onPress={() => zoom("out")} style={styles.zoomButton}><Minus size={19} color="#24424B" /></Pressable>
      </View>
    </View>
  );
}

function createMapHtml(
  routes: AdminMapProps["routes"],
  locations: NonNullable<AdminMapProps["liveLocations"]>,
  users: NonNullable<AdminMapProps["users"]>,
  playbackPoints: NonNullable<AdminMapProps["playbackPoints"]>,
  fitKey: string,
  viewState: MapViewState | null,
) {
  const userNames = new Map(users.map((user) => [user.id, user.name] as const));
  const safeRoutes = (routes ?? []).map((route) => ({
    userId: route.user.id,
    name: route.user.name,
    color: route.color,
    records: route.records
      .filter((record) => validPoint(record.latitude, record.longitude))
      .map((record) => ({
        id: record.id,
        latitude: record.latitude,
        longitude: record.longitude,
        timestamp: record.timestamp,
        speed: record.speed,
        accuracy: record.accuracy,
        sessionId: record.sessionId,
      })),
    segments: route.segments.map((segment) => ({
      points: segment.points
        .filter((point) => validPoint(point.latitude, point.longitude))
        .map((point) => ({ latitude: point.latitude, longitude: point.longitude })),
    })),
  }));
  const safeLocations = locations
    .filter((location) => validPoint(location.latitude, location.longitude))
    .map((location) => {
      const name = userNames.get(location.userId) ?? location.userId;
      const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
      return { ...location, name, initials };
    });
  const safePlaybackPoints = playbackPoints
    .filter((point) => validPoint(point.latitude, point.longitude))
    .map((point, index, points) => {
      const from = points[index < points.length - 1 ? index : index - 1];
      const to = points[index < points.length - 1 ? index + 1 : index];
      return { latitude: point.latitude, longitude: point.longitude, heading: Math.atan2(to.longitude - from.longitude, to.latitude - from.latitude) * (180 / Math.PI) };
    });
  const mapData = JSON.stringify({ center: GOA_CENTER, routes: safeRoutes, locations: safeLocations, playbackPoints: safePlaybackPoints, fitKey, viewState }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
html,body,#map{height:100%;width:100%;margin:0;padding:0;background:#dfe8e6}body{font-family:Arial,sans-serif}.leaflet-container{font:12px Arial,sans-serif}.live-avatar{position:relative;display:grid;place-items:center;width:30px;height:30px;border:2px solid #fff;border-radius:50%;color:#fff;font-size:10px;font-weight:bold;box-shadow:0 2px 6px #26384466}.tracking-live-indicator{position:absolute;right:-3px;bottom:-2px;width:10px;height:10px;border:2px solid #fff;border-radius:50%;background:#20B77A;box-shadow:0 0 5px #20B77ABF}.route-pin{width:13px;height:13px;border:2px solid #fff;border-radius:50%;box-shadow:0 1px 4px #26384466}.route-pin.start,.route-pin.end{width:23px;height:23px;display:grid;place-items:center;color:#fff;font-weight:bold;font-size:9px}.route-pin.start{background:#168b79}.route-pin.end{background:#c34f49}.playback-arrow{border:0;background:transparent}.playback-arrow svg{display:block;width:34px;height:40px;overflow:visible;filter:drop-shadow(0 2px 3px #162a3a8c);transform-origin:50% 50%}.playback-arrow path{fill:#3267D5;stroke:#fff;stroke-width:2.5;stroke-linejoin:round}.map-popup{min-width:165px;color:#263844}.map-popup ul{display:grid;gap:7px;margin:8px 0 0;padding:0;list-style:none}.map-popup li{display:grid;gap:2px;padding-top:6px;border-top:1px solid #edf1f1}.nearby-person{display:grid;width:100%;gap:2px;padding:5px 0;border:0;background:transparent;color:inherit;text-align:left}.nearby-person:active b{color:#125c63}.map-popup li small{color:#87969b}.map-popup strong{display:block;color:#168b79;margin-bottom:4px}.map-popup small{display:block;margin-top:4px;color:#61727b}.direction{font-size:16px;font-weight:bold;text-shadow:0 0 2px #fff}.attribution{position:absolute;z-index:1000;right:0;bottom:0;padding:2px 5px;background:#ffffffc9;color:#52666d;font-size:9px}.map-error{display:none;position:absolute;inset:0;z-index:900;align-items:center;justify-content:center;text-align:center;padding:24px;background:#f8fafb;color:#52666d}</style>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" onerror="document.addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('map-error');if(e){e.textContent='Map library could not load. Check this device’s internet connection.';e.style.display='flex'}})"></script></head>
<body><div id="map"></div><div class="map-error" id="map-error">Map tiles could not load. Check this device’s internet connection.</div><div class="attribution">© OpenStreetMap contributors</div>
<script>
const data=${mapData};
const keepView=Boolean(data.viewState&&data.viewState.fitKey===data.fitKey);
const map=L.map('map',{zoomControl:false,dragging:true,touchZoom:true,doubleClickZoom:true,scrollWheelZoom:true}).setView(keepView?data.viewState.center:data.center,keepView?data.viewState.zoom:12);
window.adminMapZoom=(direction)=>direction==='in'?map.zoomIn():map.zoomOut();
let playbackMarker=null;let playbackHalo=null;let playbackTrail=null;
window.setPlaybackIndex=(index)=>{const startIndex=Math.floor(index);const a=data.playbackPoints[startIndex];if(!a)return;const b=data.playbackPoints[Math.min(startIndex+1,data.playbackPoints.length-1)]||a;const fraction=index-startIndex;const point=[a.latitude+(b.latitude-a.latitude)*fraction,a.longitude+(b.longitude-a.longitude)*fraction];const path=data.playbackPoints.slice(0,startIndex+1).map(p=>[p.latitude,p.longitude]);if(fraction>0)path.push(point);if(path.length>1){if(playbackHalo)playbackHalo.setLatLngs(path);else playbackHalo=L.polyline(path,{color:'#35B6FF',weight:13,opacity:.28,lineCap:'round',lineJoin:'round',interactive:false}).addTo(map);if(playbackTrail)playbackTrail.setLatLngs(path);else playbackTrail=L.polyline(path,{color:'#168BFF',weight:6,opacity:1,lineCap:'round',lineJoin:'round',interactive:false}).addTo(map)}else{if(playbackHalo){map.removeLayer(playbackHalo);playbackHalo=null}if(playbackTrail){map.removeLayer(playbackTrail);playbackTrail=null}}const from=startIndex<data.playbackPoints.length-1?a:(data.playbackPoints[Math.max(0,startIndex-1)]||a);const to=startIndex<data.playbackPoints.length-1?b:a;const heading=Math.atan2(to.longitude-from.longitude,to.latitude-from.latitude)*180/Math.PI;const icon=L.divIcon({className:'playback-arrow',html:'<svg viewBox="0 0 32 38" style="transform:rotate('+heading+'deg)"><path d="M16 2 29 35 16 28 3 35Z" /></svg>',iconSize:[34,40],iconAnchor:[17,20]});if(playbackMarker){playbackMarker.setLatLng(point);const arrow=playbackMarker.getElement()?.querySelector('svg');if(arrow)arrow.setAttribute('style','transform:rotate('+heading+'deg)')}else playbackMarker=L.marker(point,{icon,interactive:false,keyboard:false,zIndexOffset:1000}).addTo(map)};
const tileLayer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
tileLayer.on('tileerror',()=>{document.getElementById('map-error').style.display='flex'});
tileLayer.on('tileload',()=>{document.getElementById('map-error').style.display='none'});
const bounds=[];
const esc=(value)=>String(value??'').replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.addEventListener('click',(event)=>{const target=event.target;if(!(target instanceof Element))return;const button=target.closest('[data-user-id]');if(button)window.ReactNativeWebView?.postMessage(JSON.stringify({type:'select-live-user',userId:button.getAttribute('data-user-id')}))});
for(const route of data.routes){
  for(const segment of route.segments){
    const points=segment.points.map((p)=>[p.latitude,p.longitude]);
    if(points.length>1)L.polyline(points,{color:'#C7D0D5',weight:2,opacity:.9}).addTo(map);
    for(const p of points)bounds.push(p);
  }
    route.records.forEach((record,index)=>{
    const start=index===0,end=index===route.records.length-1;
    if(!start&&!end)return;
    const cls=start?'route-pin start':end?'route-pin end':'route-pin';
    const html='<div class="'+cls+'" style="background:'+esc(start?'#168b79':end?'#c34f49':route.color)+'">'+(start?'S':end?'E':'')+'</div>';
    const popup='<div class="map-popup"><strong>'+esc(route.name)+'</strong><small>'+esc(record.timestamp)+'</small><small>'+record.latitude.toFixed(5)+', '+record.longitude.toFixed(5)+'</small>'+(record.speed==null?'':'<small>Speed '+esc(record.speed)+' km/h</small>')+'</div>';
    const point=[record.latitude,record.longitude];bounds.push(point);
    L.marker(point,{icon:L.divIcon({className:'',html,iconSize:[27,27],iconAnchor:[13,13]})}).bindPopup(popup).addTo(map);
  });
}
for(const location of data.locations){
  const point=[location.latitude,location.longitude];bounds.push(point);
  const color=location.status==='Online'?'#218a70':'#e78645';
  const indicator=location.status==='Online'?'<i class="tracking-live-indicator" title="Tracking active"></i>':'';
  const icon=L.divIcon({className:'',html:'<div class="live-avatar" style="background:'+color+'">'+esc(location.initials)+indicator+'</div>',iconSize:[32,32],iconAnchor:[16,16]});
  const popup='<div class="map-popup"><strong>'+esc(location.name)+'</strong><small>'+esc(location.status)+' · '+esc(location.lastUpdatedAt)+'</small><small>'+location.latitude.toFixed(5)+', '+location.longitude.toFixed(5)+'</small>'+(location.speed==null?'':'<small>Speed '+esc(location.speed)+' km/h</small>')+'</div>';
  const marker=L.marker(point,{icon}).addTo(map);
  marker.on('click',()=>{const origin=map.latLngToLayerPoint(point);const nearby=data.locations.filter(other=>origin.distanceTo(map.latLngToLayerPoint([other.latitude,other.longitude]))<=42);const content=nearby.length>1?'<div class="map-popup"><strong>'+nearby.length+' people nearby</strong><ul>'+nearby.map(person=>'<li><button type="button" class="nearby-person" data-user-id="'+esc(person.userId)+'"><b>'+esc(person.name)+'</b><small>'+esc(person.status)+' - '+esc(person.lastUpdatedAt.slice(0,16))+'</small></button></li>').join('')+'</ul></div>':popup;marker.bindPopup(content).openPopup();if(nearby.length===1)window.ReactNativeWebView?.postMessage(JSON.stringify({type:'select-live-user',userId:location.userId}))});
}
if(!keepView){if(bounds.length>1)map.fitBounds(bounds,{padding:[32,32],maxZoom:15});else if(bounds.length===1)map.setView(bounds[0],15)}
const reportMapView=()=>{const center=map.getCenter();window.ReactNativeWebView?.postMessage(JSON.stringify({type:'map-view',center:[center.lat,center.lng],zoom:map.getZoom(),fitKey:data.fitKey}))};
if(bounds.length||keepView){reportMapView();map.on('moveend zoomend',reportMapView)}
</script></body></html>`;
}

function validPoint(latitude: number, longitude: number) {
  return Number.isFinite(latitude) && Number.isFinite(longitude)
    && latitude >= -90 && latitude <= 90
    && longitude >= -180 && longitude <= 180;
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden", borderRadius: 12, borderWidth: 1, borderColor: "#D8E0E2", backgroundColor: "#DFE8E6", position: "relative" },
  webView: { flex: 1, backgroundColor: "transparent" },
  zoomControls: { position: "absolute", zIndex: 2, elevation: 5, top: 12, right: 12, gap: 8 },
  zoomButton: { width: 46, height: 46, borderRadius: 10, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", elevation: 4, shadowColor: "#000000", shadowOpacity: 0.18, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
});
