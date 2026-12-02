import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import type { AdminMapProps } from "./AdminMap.types";
import { GOA_CENTER } from "@/features/admin/utils/mapUtils";

export function AdminMap({ routes = [], visibleIds = [], liveLocations = [], users = [], selectedLiveIds = [], onSelectLive, height = 390 }: AdminMapProps) {
  const visibleRoutes = useMemo(() => routes.filter((route) => visibleIds.includes(route.user.id)), [routes, visibleIds]);
  const visibleLocations = useMemo(
    () => liveLocations.filter((location) => !selectedLiveIds.length || selectedLiveIds.includes(location.userId)),
    [liveLocations, selectedLiveIds],
  );
  const html = useMemo(
    () => createMapHtml(visibleRoutes, visibleLocations, users),
    [visibleRoutes, visibleLocations, users],
  );

  return (
    <View style={[styles.frame, { height }]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html, baseUrl: "https://www.openstreetmap.org/" }}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event) => {
          try {
            const message = JSON.parse(event.nativeEvent.data) as { type?: string; userId?: string };
            if (message.type === "select-live-user" && message.userId) onSelectLive?.(message.userId);
          } catch {
            // Ignore messages that are not map selection events.
          }
        }}
        style={styles.webView}
      />
    </View>
  );
}

function createMapHtml(
  routes: AdminMapProps["routes"],
  locations: NonNullable<AdminMapProps["liveLocations"]>,
  users: NonNullable<AdminMapProps["users"]>,
) {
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
      arrows: segment.arrows,
    })),
  }));
  const safeLocations = locations
    .filter((location) => validPoint(location.latitude, location.longitude))
    .map((location) => ({
      ...location,
      name: users.find((user) => user.id === location.userId)?.name ?? location.userId,
    }));
  const mapData = JSON.stringify({ center: GOA_CENTER, routes: safeRoutes, locations: safeLocations }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
html,body,#map{height:100%;width:100%;margin:0;padding:0;background:#dfe8e6}body{font-family:Arial,sans-serif}.leaflet-container{font:12px Arial,sans-serif}.live-pin{width:22px;height:22px;border:3px solid #fff;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);box-shadow:0 2px 6px #26384466}.live-pin i{display:block;width:6px;height:6px;border-radius:50%;background:#fff;position:absolute;top:5px;left:5px}.route-pin{width:13px;height:13px;border:2px solid #fff;border-radius:50%;box-shadow:0 1px 4px #26384466}.route-pin.start,.route-pin.end{width:23px;height:23px;display:grid;place-items:center;color:#fff;font-weight:bold;font-size:9px}.route-pin.start{background:#168b79}.route-pin.end{background:#c34f49}.map-popup{min-width:165px;color:#263844}.map-popup strong{display:block;color:#168b79;margin-bottom:4px}.map-popup small{display:block;margin-top:4px;color:#61727b}.direction{font-size:16px;font-weight:bold;text-shadow:0 0 2px #fff}.attribution{position:absolute;z-index:1000;right:0;bottom:0;padding:2px 5px;background:#ffffffc9;color:#52666d;font-size:9px}.map-error{display:none;position:absolute;inset:0;z-index:900;align-items:center;justify-content:center;text-align:center;padding:24px;background:#f8fafb;color:#52666d}</style>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" onerror="document.addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('map-error');if(e){e.textContent='Map library could not load. Check this device’s internet connection.';e.style.display='flex'}})"></script></head>
<body><div id="map"></div><div class="map-error" id="map-error">Map tiles could not load. Check this device’s internet connection.</div><div class="attribution">© OpenStreetMap contributors</div>
<script>
const data=${mapData};
const map=L.map('map',{zoomControl:true}).setView(data.center,12);
const tileLayer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
tileLayer.on('tileerror',()=>{document.getElementById('map-error').style.display='flex'});
tileLayer.on('tileload',()=>{document.getElementById('map-error').style.display='none'});
const bounds=[];
const esc=(value)=>String(value??'').replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const route of data.routes){
  for(const segment of route.segments){
    const points=segment.points.map((p)=>[p.latitude,p.longitude]);
    if(points.length>1)L.polyline(points,{color:route.color,weight:4,opacity:.9}).addTo(map);
    for(const p of points)bounds.push(p);
    for(const arrow of segment.arrows){const p=[arrow.position[0],arrow.position[1]];bounds.push(p);L.marker(p,{icon:L.divIcon({className:'',html:'<span class="direction" style="color:'+esc(route.color)+'">➜</span>',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(map)}
  }
  route.records.forEach((record,index)=>{
    const start=index===0,end=index===route.records.length-1;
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
  const icon=L.divIcon({className:'',html:'<div class="live-pin" style="background:'+color+'"><i></i></div>',iconSize:[28,32],iconAnchor:[14,28]});
  const popup='<div class="map-popup"><strong>'+esc(location.name)+'</strong><small>'+esc(location.status)+' · '+esc(location.lastUpdatedAt)+'</small><small>'+location.latitude.toFixed(5)+', '+location.longitude.toFixed(5)+'</small>'+(location.speed==null?'':'<small>Speed '+esc(location.speed)+' km/h</small>')+'</div>';
  L.marker(point,{icon}).bindPopup(popup).on('click',()=>window.ReactNativeWebView?.postMessage(JSON.stringify({type:'select-live-user',userId:location.userId}))).addTo(map);
}
if(bounds.length>1)map.fitBounds(bounds,{padding:[32,32],maxZoom:15});else if(bounds.length===1)map.setView(bounds[0],15);
</script></body></html>`;
}

function validPoint(latitude: number, longitude: number) {
  return Number.isFinite(latitude) && Number.isFinite(longitude)
    && latitude >= -90 && latitude <= 90
    && longitude >= -180 && longitude <= 180;
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden", borderRadius: 12, borderWidth: 1, borderColor: "#D8E0E2", backgroundColor: "#DFE8E6" },
  webView: { flex: 1, backgroundColor: "transparent" },
});
