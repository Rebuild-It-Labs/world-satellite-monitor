/**
 * 3D Earth Horizon Occlusion & Frustum Culling Engine
 * ------------------------------------------------------------------------------------------------
 * Provides mathematically exact closed-form horizon occlusion checks for surface points and
 * elevated orbital objects (satellites) against a 3D Earth sphere centered at (0, 0, 0) with radius R = 1.0.
 *
 * Pre-allocated module-level scratch vectors guarantee ZERO Garbage Collection allocations in per-frame loops.
 */

// Module-level scratch vectors for zero-allocation math
let _tmpRay = null;

function getTmpRay(THREE) {
  if (!_tmpRay && THREE?.Vector3) {
    _tmpRay = new THREE.Vector3();
  }
  return _tmpRay;
}

/**
 * Exact closed-form horizon occlusion test for points on/near the unit Earth sphere (R ≈ 1.0).
 * 
 * Mathematical derivation:
 * Camera is at C with distance d = ||C|| > 1.
 * Surface point P has ||P|| ≈ 1.
 * Line of sight from C to P is tangent to the sphere when cos(angle P-O-C) = 1 / d.
 * Since P · C = ||P|| ||C|| cos(angle P-O-C) = d * (1 / d) = 1.0:
 * The point P is visible to camera C if and only if:
 *   P · C >= 1.0
 * 
 * A safety threshold of 0.98 is applied by default to prevent sudden pop-in at the planetary horizon limb.
 *
 * @param {{x: number, y: number, z: number}} surfacePos - World position of surface point
 * @param {{x: number, y: number, z: number}} cameraPos  - World position of camera
 * @param {number} [threshold=0.98]                     - Horizon threshold (default 0.98)
 * @returns {boolean} True if point is on the visible front hemisphere
 */
export function isSurfacePointVisible(surfacePos, cameraPos, threshold = 0.98) {
  if (!surfacePos || !cameraPos) return true;
  const dot = (surfacePos.x * cameraPos.x) + (surfacePos.y * cameraPos.y) + (surfacePos.z * cameraPos.z);
  return dot >= threshold;
}

/**
 * Ray-sphere intersection occlusion test for elevated objects (satellites at radius r > 1).
 * Checks whether the line segment from camera C to satellite S penetrates the Earth sphere (R = 1.0).
 *
 * @param {{x: number, y: number, z: number}} elevatedPos - World position of elevated object (e.g. satellite)
 * @param {{x: number, y: number, z: number}} cameraPos   - World position of camera
 * @param {number} [earthRadius=1.0]                      - Radius of occluding Earth sphere (default 1.0)
 * @returns {boolean} True if elevated object is NOT occluded by Earth
 */
export function isElevatedObjectVisible(elevatedPos, cameraPos, earthRadius = 1.0) {
  if (!elevatedPos || !cameraPos) return true;

  // 1. Vector along line segment from camera C to satellite S: D = S - C
  const dx = elevatedPos.x - cameraPos.x;
  const dy = elevatedPos.y - cameraPos.y;
  const dz = elevatedPos.z - cameraPos.z;
  const rayLenSq = (dx * dx) + (dy * dy) + (dz * dz);
  if (rayLenSq <= 1e-6) return true;

  // 2. Parameter t of closest approach to Earth center (0, 0, 0) on line C + t*D
  // Center is origin O: projection of -C onto D is -(C · D) / ||D||^2
  const cDotD = (cameraPos.x * dx) + (cameraPos.y * dy) + (cameraPos.z * dz);
  const t = -cDotD / rayLenSq;

  // If closest approach is outside line segment [0, 1], segment does not hit sphere center
  if (t <= 0 || t >= 1) return true;

  // 3. Perpendicular distance squared from origin to ray at parameter t:
  // ||C + t*D||^2 = ||C||^2 - t^2 * ||D||^2 (by orthogonality)
  const cLenSq = (cameraPos.x * cameraPos.x) + (cameraPos.y * cameraPos.y) + (cameraPos.z * cameraPos.z);
  const perpDistSq = cLenSq - (t * t * rayLenSq);

  // Object is visible if ray misses the Earth sphere
  return perpDistSq > (earthRadius * earthRadius);
}

/**
 * High-level entity visibility helper combining horizon occlusion and optional frustum check.
 *
 * @param {{x: number, y: number, z: number}} pos 
 * @param {THREE.Camera} camera 
 * @param {THREE.Frustum} [frustum] 
 * @param {boolean} [isElevated=false] 
 * @returns {boolean}
 */
export function isEntityVisible(pos, camera, frustum = null, isElevated = false) {
  if (!pos || !camera) return true;
  const camPos = camera.position;

  const horizonVisible = isElevated
    ? isElevatedObjectVisible(pos, camPos)
    : isSurfacePointVisible(pos, camPos);

  if (!horizonVisible) return false;

  if (frustum && typeof frustum.containsPoint === 'function') {
    if (!frustum.containsPoint(pos)) return false;
  }

  return true;
}
