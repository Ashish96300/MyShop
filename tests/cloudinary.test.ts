import assert from "node:assert/strict";
import test from "node:test";
import { cloudinaryImageProps, cloudinaryUrl } from "../src/lib/cloudinary.ts";

test("a public ID becomes an optimised delivery URL", () => {
  assert.equal(cloudinaryUrl("myshop/paper tea cup", 400, "demo"), "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_400/myshop/paper%20tea%20cup");
  assert.equal(cloudinaryUrl("/cup", undefined, "demo"), "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/cup");
});

test("a public ID without a configured cloud name yields no URL so the placeholder shows", () => {
  assert.equal(cloudinaryUrl("myshop/cup", 400, undefined), undefined);
  assert.equal(cloudinaryImageProps("myshop/cup", [320], undefined), undefined);
  assert.equal(cloudinaryUrl("   ", 400, "demo"), undefined);
});

test("existing Cloudinary URLs get transformations inserted; other URLs are untouched", () => {
  assert.equal(cloudinaryUrl("https://res.cloudinary.com/demo/image/upload/v123/cup.jpg", 320), "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_320/v123/cup.jpg");
  assert.equal(cloudinaryUrl("https://example.com/cup.jpg", 320, "demo"), "https://example.com/cup.jpg");
});

test("responsive props include a width-descriptor srcSet only for Cloudinary images", () => {
  const props = cloudinaryImageProps("cup", [640, 320], "demo")!;
  assert.ok(props.src.includes("w_640"));
  assert.equal(props.srcSet, "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_320/cup 320w, https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_640/cup 640w");
  assert.deepEqual(cloudinaryImageProps("https://example.com/a.jpg", [320], "demo"), { src: "https://example.com/a.jpg" });
});
