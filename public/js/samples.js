// Sample products and drawings. Used by the demo, and by a product that has no photo yet.
const F='<path fill="#f0701e" d="M76 128c-4-20 12-24 10-42 14 8 12 20 18 24 2-10 6-18 14-24 0 18 14 22 8 42z"/><path fill="#ffd257" d="M90 128c-2-12 8-14 8-24 10 8 14 16 8 24z"/>',L='<path fill="#1f1817" d="M54 146h16l-6 26H52zM130 146h16l2 26h-12z"/>',S='<ellipse cx="100" cy="173" rx="70" ry="7" fill="#d3c1bd"/>';
export const ART={
box:S+L+'<path fill="#3b302e" d="M44 40h112v110H44z"/><path fill="#5b4b48" d="M38 32h124v14H38z"/><path fill="#2a2120" d="M56 58h88v46H56zM56 114h88v24H56z"/><path fill="#77635f" d="M62 66h76v5H62zM62 78h76v5H62zM62 90h76v5H62z"/><path fill="#ddd0cc" d="M92 122h16v7H92z"/>',
pot:S+'<path fill="#2a2120" d="M88 0h24v34H88z"/><path fill="#1f1817" d="M66 150h16l-10 24H58zM118 150h16l8 24h-14z"/><path fill="#5b4b48" d="M58 32h84v12H58z"/><path fill="#3b302e" d="M66 44h68c4 18 24 28 24 54s-20 34-24 54H66c-4-20-24-28-24-54s20-36 24-54z"/><path fill="#5b4b48" d="M44 88h112v7H44z"/><path fill="#1f1817" d="M80 102h40v32H80z"/><path fill="#f0701e" d="M86 122h28v7H86z"/>',
win:S+L+'<path fill="#2a2120" d="M88 0h24v36H88z"/><path fill="#3b302e" d="M42 40h116v110H42z"/><path fill="#5b4b48" d="M36 32h128v13H36z"/><path fill="#15100f" d="M56 58h88v74H56z"/>'+F+'<path fill="#ddd0cc" d="M148 84h5v24h-5z"/>',
ins:S+'<path fill="#a1493b" d="M20 24h160v148H20z"/><path fill="#c06a57" d="M20 24h160v14H20z"/><path fill="#3b302e" d="M38 52h124v120H38z"/><path fill="#15100f" d="M54 68h92v66H54z"/>'+F+'<path fill="#5b4b48" d="M54 146h92v6H54zM54 157h92v6H54z"/>',
gas:S+'<path fill="#4a3d3b" d="M50 24h100v142H50z"/><path fill="#6f5d59" d="M50 24h100v12H50z"/><path fill="#e8dcd8" d="M62 50h76v76H62z"/><path fill="#f0701e" d="M68 56h64v18H68z"/><path fill="#ff9d4a" d="M68 80h64v18H68z"/><path fill="#c9b5b0" d="M68 104h64v16H68z"/><circle cx="100" cy="146" r="8" fill="#ddd0cc"/>',
pipe:S+'<path fill="#3b302e" d="M74 14h52v156H74z"/><path fill="#6f5d59" d="M82 14h9v156h-9z"/><path fill="#1f1817" d="M70 26h60v10H70zM70 148h60v10H70z"/><ellipse cx="100" cy="14" rx="26" ry="7" fill="#15100f"/>',
grate:S+'<path fill="#3b302e" d="M30 74h140v14H30zM30 132h140v14H30zM38 146h14v26H38zM148 146h14v26h-14z"/><path fill="#5b4b48" d="M42 58h12v86H42zM68 58h12v86H68zM94 58h12v86H94zM120 58h12v86h-12zM146 58h12v86h-12z"/>',
scut:S+'<path fill="none" stroke="#5b4b48" stroke-width="6" d="M50 74c0-66 92-66 92 0"/><path fill="#a89c99" d="M34 68h124l-20 104H60z"/><path fill="#cfc5c2" d="M44 68h20l14 104H62z"/><path fill="#1f1817" d="M42 68c16-24 92-24 108 0z"/><path fill="#8c1d18" d="M158 30h8v90h-8z"/><path fill="#5b4b48" d="M148 116h28v42l-14 12-14-12z"/>',
co:S+'<rect x="42" y="36" width="116" height="126" rx="16" fill="#fff"/><path fill="#d9cbc7" d="M42 140h116v6c0 9-7 16-16 16H58c-9 0-16-7-16-16z"/><rect x="60" y="54" width="80" height="34" rx="4" fill="#33413a"/><path fill="#b6e6b4" d="M92 62h16v18H92zm4 4v10h8V66z" fill-rule="evenodd"/><circle cx="100" cy="116" r="13" fill="#8c1d18"/>'};
export const SAMPLES=[
['c1','Colliery 180 coal stove','Stoves','Coal',185,1549,4,'box','Large steel coal stove with a side hopper and a shaker grate.'],
['c2','Station pot-belly stove','Stoves','Coal',140,899,6,'pot','Cast iron pot-belly with a flat top for a kettle.'],
['c3','Pithead 90 coal heater','Stoves','Coal',90,649,0,'box','Compact coal heater for a workshop or cabin.'],
['w1','Ashdown wood stove','Stoves','Wood',150,1199,5,'win','Wide glass door and room for 45 cm logs.'],
['w2','Lodge 70 wood stove','Stoves','Wood',70,579,9,'win','Small wood stove for one room, on short cast legs.'],
['w3','Hearthbox fireplace insert','Fireplaces','Wood',130,1799,2,'ins','Slides into an existing masonry fireplace.'],
['p1','Granary pellet stove','Stoves','Pellet',200,2249,3,'win','Thermostat control and a hopper that feeds itself.'],
['p2','Millhouse pellet insert','Fireplaces','Pellet',160,2399,0,'ins','Pellet heat for an existing fireplace opening.'],
['g1','Patrol gas heater','Heaters','Gas',45,189,14,'gas','Rolling cabinet heater with three heat settings.'],
['g2','Wallmount gas heater','Heaters','Gas',65,329,8,'gas','Vented wall heater with a safety shut-off.'],
['a1','Black flue pipe, 150 mm','Fittings','',0,59,40,'pipe','One metre of enamelled steel flue pipe.'],
['a2','Cast iron grate','Fittings','',0,75,18,'grate','Replacement grate for coal and wood stoves.'],
['a3','Coal scuttle and shovel','Fittings','',0,64,11,'scut','Galvanised bucket with a matching shovel.'],
['a4','Carbon monoxide alarm','Fittings','',0,50,30,'co','Battery alarm with a test button.']
].map(a=>Object.fromEntries('id name cat fuel area price stock art text'.split(' ').map((k,i)=>[k,a[i]])));
