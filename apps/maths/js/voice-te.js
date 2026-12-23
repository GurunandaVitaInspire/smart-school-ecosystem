'use strict';
/* ============ Recorded voice: which clip (audio/te/<id>.mp3 for Telugu, audio/hi/<id>.mp3 for Hindi, audio/en/<id>.mp3 for English) says which English line ============
   Game text holds random numbers, so each line is recognised by a fixed phrase in it.
   If you reword an English explanation, update its phrase here. All lines: audio/tenglish-map.txt, audio/hindi-map.txt, audio/english-map.txt in the maths repo */
/* spoken around a wrong answer (why, why_2.., next_1..) */
const WHY = ["Let's see why.", 'Not quite. Let’s look at it together.', 'Almost there. Here’s what happened.', 'Good try! Let’s find the slip.', 'Hmm, that’s not it. Let me show you.'];
const NEXT = ['Now you know the trick. Let’s try the next one.', 'Remember this, and the next round will be easy.', 'Mistakes help us learn. You’ve got this!'];
/* how many of each variant are recorded per language: good_N praise, WHY openers, NEXT closers, <game>.right_N */
const VARIANTS = { te: { good: 5, why: 1, next: 0, right: 0 }, en: { good: 8, why: 5, next: 3, right: 2 }, hi: { good: 8, why: 5, next: 3, right: 2 } };
const escRe = s => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const TE_CLIPS = [
  ['voice_on', /^Voice explanations are on/],
  ...WHY.map((s, i) => [i ? `why_${i + 1}` : 'why', escRe(s)]), ...NEXT.map((s, i) => [`next_${i + 1}`, escRe(s)]),
  ['result_0', /^Keep going, every/], ['result_1', /^Good start!/], ['result_2', /^Great run!/], ['result_3', /^Perfect trail!/],
  [m => `score_${m[1]}`, /You scored (\d+) out of/],

  ['frog.wrong', /but the frog landed on/], ['frog.add_pos', /"\+ [^"]*" means \d+ hops? right/], ['frog.add_neg', /"\+ [^"]*" means \d+ hops? left/],
  ['frog.sub_pos', /"− [^"]*" means \d+ hops? left/], ['frog.sub_neg', /Subtracting a negative flips/], ['frog.tip', /you added instead of subtracting/],
  ['pizza.serve_wrong', /You topped \d/], ['pizza.serve_explain', /“big parts” was cut/], ['pizza.serve_slip', /Common slip/], ['pizza.not_simple', /not simplified/], ['pizza.plain', /That’s the plain part/],
  ['pizza.leftover', /not the leftover slices/], ['pizza.recount', /Count again: exactly/], ['pizza.pick_explain', /HCF\(\d+, \d+\) =/],
  ['balance.tipped', /the scale tipped/],
  ['factor.no_divide', /doesn’t divide/], ['factor.tip_2', /is even, so 2 works/], ['factor.tip_3', /Its digits add to/], ['factor.tip_5', /It ends in \d, so 5/], ['factor.tip_big', /Try 7, 11 or 13/],
  ['zeros.wrong', /The curve crosses at/], ['zeros.explain', /Two numbers that multiply to/],
  ['lines.wrong_parallel', /These lines are parallel/], ['lines.wrong_none', /These lines do cross/], ['lines.wrong_point', /isn’t on both lines/], ['lines.explain_parallel', /Compare: the second equation/], ['lines.explain_cross', /The lines cross at/],
  ['cannon.wrong', /the ball flew from/], ['cannon.divide', /Divide by \d+ first/], ['cannon.explain', /Split the middle/],
  ['stairs.n_jumps', /You made n jumps/], ['stairs.forgot_a', /forgot the starting height/], ['stairs.one_short', /One jump short/], ['stairs.no_half', /forgot to halve/], ['stairs.need_2a', /Inside the bracket/],
  ['stairs.only_last', /only the last step/], ['stairs.explain_nth', /a\d+ = a \+ \(n − 1\)d/], ['stairs.explain_sum', /= n\/2 × \(first \+ last\)/], ['stairs.explain_odd', /plus the middle step/],
  ['treasure.grid_walk', /walk along the grid lines/], ['treasure.no_root', /forgot the square root/], ['treasure.add_squares', /Pythagoras adds the squares/], ['treasure.square_first', /Square each difference first/], ['treasure.dist_explain', /d = √\(\(/],
  ['treasure.dug_wrong', /You dug at/], ['treasure.swapped', /You swapped m and n/], ['treasure.mid_explain', /Midpoint = \(\(/], ['treasure.sec_explain', /Section formula:/],
  ['shadow.flipped', /Ratio flipped/], ['shadow.added', /Similar triangles scale by/], ['shadow.same_45', /only when the sun is at 45/], ['shadow.tower_explain', /Same sun angle/],
  ['shadow.bpt_flipped', /Ratio upside-down/], ['shadow.bpt_added', /Sides are proportional/], ['shadow.bpt_equal', /EC equals DB only/], ['shadow.bpt_no_divide', /forgot to divide by AD/], ['shadow.bpt_check', /Check with the ratio: AD/], ['shadow.bpt_explain', /BPT:/],
  ['trig.used_sin', /sin uses the hypotenuse/], ['trig.divided', /You divided\. tan/], ['trig.used_cos', /links the distance to the line of sight/], ['trig.explain', /Opposite = height, Adjacent/],
  ['sector.cut_wrong', /That slice is \d+°/], ['sector.arc', /arc length formula/], ['sector.used_180', /A full circle is 360/], ['sector.whole', /That’s the whole pie/], ['sector.explain', /Area = \(\d+\/360\)/],
  ['pour.cone_2', /Looks like half, right/], ['pour.cone_4', /Close, but it’s exactly 3/], ['pour.cone_half', /holds less than half/], ['pour.cone_explain', /3 cones fill one/],
  ['pour.sphere_half', /chunkier than/], ['pour.sphere_3q', /A bit too much/], ['pour.sphere_third', /cone’s ratio, not/], ['pour.sphere_explain', /Sphere = ⁴⁄₃πr³/],
  ['pour.hemi_half', /Hemisphere = ⅔πr³ and the/], ['pour.hemi_third', /That’s the cone ratio/], ['pour.hemi_1', /misses the corners/], ['pour.hemi_explain', /Hemisphere = ⅔πr³, cylinder/],
  ['pour.calc_cyl', /That’s the cylinder\./], ['pour.calc_square', /Radius must be squared/], ['pour.calc_both', /Use πr²h, then/], ['pour.calc_explain', /V = ⅓ × 22\/7/],
  [m => `seesaw.push_${m[1]}`, /Not balanced yet: the (left|right)/],
  ['prob.spin_others', /not the “other” sectors/], ['prob.spin_not', /That’s P\(not /], ['prob.spin_quarter', /There are 4 colours/], ['prob.bag_blue', /That’s P\(blue\)/], ['prob.bag_total', /Divide by the total/],
  ['prob.bag_colours', /count marbles/i], ['prob.bag_recount', /Count the green marbles/], ['prob.dice_sums', /11 possible sums/], ['prob.dice_12', /Two dice give/], ['prob.dice_order', /Order matters/], ['prob.dice_explain', /36 equally likely pairs/], ['prob.explain', /Favourable = \d/],
  ['ratios.fix_hyp', /hypotenuse faces the right angle/], ['ratios.fix_opp', /opposite side sits across/], ['ratios.fix_adj', /adjacent side touches/],
  [m => `ratios.thats_${m[1]}`, /That’s (sin|cos|tan) θ = /], [m => `ratios.flip_${{ cosec: 'sin', sec: 'cos', cot: 'tan' }[m[1]]}`, /That’s the flip \((cosec|sec|cot)/], [m => `ratios.explain_${m[1]}`, /(sin|cos|tan) θ = \w+\/\w+ = \d/],
  [m => `ratios.is_${m[1]}${m[2]}`, /That value is (sin|cos|tan) (\d+)°/], [m => `ratios.${m[2]}${m[1]}`, /triangle, for (\d+)°: (sin|cos|tan) =/],
  ['ratios.id_not_minus', /cos θ is not 1 − sin θ/], ['ratios.id_cosec', /That’s cosec θ/], ['ratios.id_explain', /cos²θ = 1 − sin²θ = /],
  ['tangent.not_90', /The angle at [OP] isn’t 90/], ['tangent.same_angle', /is not equal to ∠APB/], ['tangent.half_angle', /That’s only ∠AOP/], ['tangent.forgot_90s', /forgot to subtract the two/], ['tangent.angle_explain', /OA ⟂ PA/],
  ['tangent.not_minus', /PT isn’t OP − r/], ['tangent.op_hyp', /OP is the hypotenuse/], ['tangent.too_long', /Too long: PT/], ['tangent.len_explain', /OT ⟂ PT, so/],

  /* instructions in Bulbo's speech bubble */
  ['frog.coach_0', /Click the lily pad/], ['frog.coach_1', /which direction, how many/], ['frog.coach_2', /Careful with the double/], ['frog.coach_3', /getting the hang/], ['frog.coach_4', /Last pond/],
  ['pizza.coach_serve', /Tap slices to add/], ['pizza.coach_pick', /Which fraction is this pizza/], ['balance.coach', /Get ONE bag/], ['factor.coach', /Pick a prime/], ['zeros.coach', /The graph is hidden/],
  ['lines.coach_0', /Solve, then click the grid/], ['lines.coach_1', /could these lines even/], ['cannon.coach', /launch pad and the/], ['stairs.coach_sum', /Find the TOTAL/], ['stairs.coach_nth', /far-away step/],
  ['treasure.coach_dig', /Dig where/], ['treasure.coach_ratio', /Ratio clue/], ['treasure.coach_dist', /How far is the walk/], ['treasure.coach_last', /Final treasure/], ['shadow.coach_tower', /Use the stick’s shadow/], ['shadow.coach_bpt', /red line is parallel/],
  ['trig.coach', /Drag the slider to aim/], ['trig.locked', /Locked on!/], ['sector.coach', /Drag the red handle/], ['sector.cut_ok', /Perfect \d+° slice/], ['pour.coach', /Predict first/], ['seesaw.coach', /Drag the yellow pivot/], ['prob.coach', /Predict the probability/],
  ['ratios.coach_sides', /First name the sides/], ['ratios.coach_exact', /Use the special triangle/], ['ratios.coach_identity', /Use the identity/], [m => `ratios.tap_${m[1].toLowerCase()}`, /Tap the (HYP|OPP|ADJ)/], [m => `ratios.named_${m[1]}`, /Sides named! Now: (sin|cos|tan)/],
  ['tangent.coach_ruler', /Turn the ruler/], ['tangent.coach_corners', /Tap the two corners/], ['tangent.both_90', /Both 90°/], ['tangent.found', /Tangent found/]
];

/* clips for an English line, in the order it says them. A clip stands for its whole line: it says the idea in general
   words because one recording cannot say the round's random numbers, which stay on screen. */
function teClips(text) {
  const s = stripTags(text), hits = [];
  for (const [id, re] of TE_CLIPS) { const m = s.match(re); if (m) hits.push([m.index, typeof id === 'string' ? id : id(m)]); }
  return hits.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
