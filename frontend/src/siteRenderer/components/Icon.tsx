import {
  Award, BarChart3, Bot, BookOpen, Camera, Check, Clock, Cloud, Code, Cpu, CreditCard,
  Globe, Headphones, Heart, Layers, Leaf, Lock, Mail, MapPin, MessageSquare, Package,
  Phone, Rocket, Settings, Shield, ShoppingCart, Sparkles, Star, Target, Truck, Users,
  Wrench, Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  award: Award, "bar-chart": BarChart3, chart: BarChart3, bot: Bot, robot: Bot, book: BookOpen,
  camera: Camera, check: Check, clock: Clock, cloud: Cloud, code: Code, cpu: Cpu,
  "credit-card": CreditCard, globe: Globe, headphones: Headphones, support: Headphones,
  heart: Heart, layers: Layers, leaf: Leaf, lock: Lock, mail: Mail, "map-pin": MapPin,
  "message-square": MessageSquare, message: MessageSquare, package: Package, phone: Phone,
  rocket: Rocket, settings: Settings, shield: Shield, "shopping-cart": ShoppingCart,
  sparkles: Sparkles, star: Star, target: Target, truck: Truck, users: Users, wrench: Wrench,
  zap: Zap,
};

/** Add more lucide icons to the map above as your prompt's icon vocabulary grows. */
export function Icon({ name, size = 22 }: { name?: string; size?: number }) {
  const Cmp = (name && ICONS[name.toLowerCase()]) || Sparkles;
  return <Cmp size={size} aria-hidden="true" />;
}
export { Check, Mail, MapPin, Phone };
