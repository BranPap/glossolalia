import { type ReactNode, useEffect, useRef, useState } from "react";
import { Creature } from "../art/Creature";
import { BackIcon, CoinIcon } from "../art/icons";
import { creatures, fill, packs, speciesIds, starterPackFor, ui } from "../content";
import { friendPrice } from "../engine/constants";
import type { Species } from "../engine/mood";
import { coinCount, type Game, hasAdopted, switchCreature } from "../engine/play";
import {
  adoptFriend,
  buyPack,
  isItemLocked,
  isPackLocked,
  isSameLook,
  type Item,
  items,
  packPrice,
  switchPack,
  toggled,
  totalPrice,
  unownedIn,
  wearLook,
  wears,
} from "../engine/shop";
import { canSwitchPacks, isShopLocked, tutorialStep } from "../engine/tutorial";
import { type Pack, type Rarity, wordsIn } from "../engine/words";
import { playChime } from "../sound/chimes";
import { PackWords } from "./Packs";
import { CoinBadge, Confirm, Picture } from "./parts";
import "./Shop.css";
import { sleepSummary } from "./Welcome";

const tabs = ["dressUp", "packs", "friends"] as const;
export type ShopTab = (typeof tabs)[number];

const basics = packs.starter!;

interface ShopProps {
  game: Game;
  startTab: ShopTab;
  onChange: (game: Game) => void;
  onDone: () => void;
}

export function Shop({ game, startTab, onChange, onDone }: ShopProps) {
  const text = ui.shop;
  const [tab, setTab] = useState(startTab);

  function buy(bought: Game) {
    onChange(bought);
    if (game.sounds) playChime("sparkle");
  }

  return (
    <main className="page shop">
      <header>
        <button className="round-button" aria-label={text.back} onClick={onDone}>
          <BackIcon />
        </button>
        <h1>{text.title}</h1>
        <CoinBadge coins={coinCount(game)} />
      </header>
      <nav className="tabs">
        {tabs.map((id) => (
          <button key={id} aria-pressed={id === tab} onClick={() => setTab(id)}>
            {text[id]}
          </button>
        ))}
      </nav>

      <Guide game={game} tab={tab} onSeePacks={() => setTab("packs")} onDone={onDone} />

      {tab === "dressUp" && (
        // A new key when another creature comes out, so the fitting room starts from its look.
        <DressUp key={game.creature.species} game={game} onChange={onChange} onBuy={buy} />
      )}
      {tab === "packs" && <PackShelf game={game} onChange={onChange} onBuy={buy} />}
      {tab === "friends" && <Friends game={game} onChange={onChange} onBuy={buy} />}
    </main>
  );
}

/** What to do next in the shop, while the tutorial is on. */
function Guide({
  game,
  tab,
  onSeePacks,
  onDone,
}: {
  game: Game;
  tab: ShopTab;
  onSeePacks: () => void;
  onDone: () => void;
}) {
  const text = ui.placeholder.shopGuide;
  const step = tutorialStep(game, basics);
  if (!step || step === "switchPack") return null;
  const { name, species } = game.creature;

  let line: string;
  let action: ReactNode = null;
  switch (step) {
    case "cap":
      line = text.cap;
      break;
    case "starterPack":
      line = text.starterPack;
      if (tab !== "packs") {
        action = (
          <button className="gold-button" onClick={onSeePacks}>
            {fill(text.starterPackLink, { pack: starterPackFor(species).title })}
          </button>
        );
      }
      break;
    case "basics":
      line = text.done;
      action = (
        <button className="gold-button" onClick={onDone}>
          {fill(ui.summary.back, { name })}
        </button>
      );
      break;
    default:
      line = fill(text.feed, { name });
  }
  return (
    <div className="card guide">
      <p role="status">{line}</p>
      {action}
    </div>
  );
}

interface SectionProps {
  game: Game;
  onChange: (game: Game) => void;
  /** For changes that cost coins. */
  onBuy: (game: Game) => void;
}

/** A fitting room: try anything on, then buy what's new, or wear it if it's all owned. */
function DressUp({ game, onChange, onBuy }: SectionProps) {
  const text = ui.shop;
  const { name, species, look: worn } = game.creature;
  const [look, setLook] = useState(worn);
  const [isConfirming, setIsConfirming] = useState(false);

  const basket = unownedIn(look, game);
  const total = totalPrice(basket);
  const names = basket.map(({ id }) => itemName(id));
  const isTrying = !isSameLook(look, worn);
  const step = tutorialStep(game, basics);

  let caption = name;
  if (names.length === 1) caption = fill(text.tryingOne, { item: names[0]! });
  else if (names.length > 1) caption = fill(text.tryingMany, { count: names.length });
  else if (isTrying) caption = fill(text.newLook, { name });

  const buyLabel =
    names.length === 1
      ? fill(text.buy, { price: total })
      : fill(text.buyMany, { count: names.length, price: total });
  const wear = () => wearLook(game, look, Date.now());

  return (
    <div className="dress-up">
      <div className="card preview">
        <Creature species={species} face="happy" look={look} label={name} halo />
        <p>{caption}</p>
      </div>
      <div className="fitting">
        <div className="tiles">
          {items.map((item) => (
            <ItemTile
              key={item.id}
              item={item}
              game={game}
              isTried={wears(look, item)}
              pulses={step === "cap" && !isItemLocked(game, item) && !wears(look, item)}
              preview={
                <Creature
                  species={species}
                  face="content"
                  look={wears(look, item) ? look : toggled(look, item)}
                />
              }
              onToggle={() => setLook(toggled(look, item))}
            />
          ))}
        </div>
        {isTrying && (
          <div className="action-bar">
            <button className="quiet-button" onClick={() => setLook(worn)}>
              {text.reset}
            </button>
            {basket.length === 0 ? (
              <button className="gold-button" onClick={() => onChange(wear())}>
                {text.wear}
              </button>
            ) : coinCount(game) >= total ? (
              <button className="gold-button" onClick={() => setIsConfirming(true)}>
                {buyLabel}
              </button>
            ) : (
              <MoreToGo price={total} game={game} />
            )}
          </div>
        )}
      </div>
      {isConfirming && (
        <Confirm
          title={fill(text.confirmBuy, { thing: names.join(" + "), price: total })}
          details={fill(text.wearsNow, { name })}
          confirm={buyLabel}
          cancel={ui.settings.cancel}
          onConfirm={() => onBuy(wear())}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </div>
  );
}

interface ItemTileProps {
  item: Item;
  game: Game;
  isTried: boolean;
  pulses: boolean;
  preview: ReactNode;
  onToggle: () => void;
}

function ItemTile({ item, game, isTried, pulses, preview, onToggle }: ItemTileProps) {
  const text = ui.shop;
  const isOwned = game.ownedItems.includes(item.id);
  const isLocked = isItemLocked(game, item);
  let status: ReactNode;
  if (isLocked) status = <Locked />;
  else if (wears(game.creature.look, item)) status = <span className="good">{text.wearing}</span>;
  else if (isOwned) status = <span className="soft">{text.owned}</span>;
  else status = <Price price={item.price} fullPrice={item.fullPrice} />;

  return (
    <button
      className={`card tile ${pulses ? "pulse" : ""}`}
      aria-pressed={isTried}
      disabled={isLocked}
      onClick={onToggle}
    >
      {item.fullPrice && !isOwned && <span className="sale">{text.sale}</span>}
      {preview}
      <b>{itemName(item.id)}</b>
      {item.rarity && <RarityBadge rarity={item.rarity} />}
      {status}
    </button>
  );
}

const itemName = (id: string) => ui.shop.items[id as keyof typeof ui.shop.items];

function PackShelf({ game, onChange, onBuy }: SectionProps) {
  const text = ui.shop;
  const step = tutorialStep(game, basics);
  const [openId, setOpenId] = useState<string | null>(
    step === "starterPack" ? starterPackFor(game.creature.species).id : null,
  );
  const [reading, setReading] = useState<Pack | null>(null);
  const [confirming, setConfirming] = useState<Pack | null>(null);
  const { name } = game.creature;
  const canSwitch = canSwitchPacks(game, basics);

  function status(pack: Pack): ReactNode {
    if (pack.id === game.packId) return <span className="good">{ui.packs.learningNow}</span>;
    if (game.ownedPacks.includes(pack.id)) return <span className="soft">{text.owned}</span>;
    if (isPackLocked(game, pack)) return <Locked />;
    if (pack.sampler && !hasAdopted(game, pack.sampler)) {
      return <span className="soft">{comesWith(pack.sampler)}</span>;
    }
    return <Price price={packPrice(pack)} />;
  }

  function action(pack: Pack): ReactNode {
    if (pack.id === game.packId) return null;
    if (game.ownedPacks.includes(pack.id)) {
      return canSwitch ? (
        <button
          className="gold-button"
          onClick={() => onChange(switchPack(game, pack.id, basics))}
        >
          {text.learn}
        </button>
      ) : (
        <p className="detail">{ui.placeholder.packWaits}</p>
      );
    }
    if (isPackLocked(game, pack)) return <p className="detail">{ui.placeholder.locked}</p>;
    if (pack.sampler && !hasAdopted(game, pack.sampler)) return null;
    return coinCount(game) >= packPrice(pack) ? (
      <button className="gold-button" onClick={() => setConfirming(pack)}>
        {fill(text.buy, { price: packPrice(pack) })}
      </button>
    ) : (
      <MoreToGo price={packPrice(pack)} game={game} />
    );
  }

  return (
    <>
      <p className="detail">{text.packsIntro}</p>
      <ExpandingTiles
        ids={Object.keys(packs)}
        openId={openId}
        onOpen={setOpenId}
        tile={(id) => {
          const pack = packs[id]!;
          return (
            <>
              <Picture emoji={pack.emoji} />
              <b>{pack.title}</b>
              <span className="soft">
                {fill(ui.packs.words, { count: wordsIn(pack, game.language).length })}
              </span>
              <RarityBadge rarity={pack.rarity} />
              {status(pack)}
            </>
          );
        }}
        details={(id) => {
          const pack = packs[id]!;
          return (
            <>
              <h2>{pack.title}</h2>
              <p>{pack.summary}</p>
              <button className="link" onClick={() => setReading(pack)}>
                {fill(text.seeWords, { count: wordsIn(pack, game.language).length })}
              </button>
              {action(pack)}
            </>
          );
        }}
      />
      {reading && <PackWords pack={reading} game={game} onClose={() => setReading(null)} />}
      {confirming && (
        <Confirm
          title={fill(text.confirmBuy, { thing: confirming.title, price: packPrice(confirming) })}
          details={canSwitch ? fill(text.startsNow, { name }) : ui.placeholder.packWaits}
          confirm={fill(text.buy, { price: packPrice(confirming) })}
          cancel={ui.settings.cancel}
          onConfirm={() => onBuy(buyPack(game, confirming, basics, Date.now()))}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}

function Friends({ game, onChange, onBuy }: SectionProps) {
  const text = ui.shop;
  const [openId, setOpenId] = useState<Species | null>(null);
  const [confirming, setConfirming] = useState<Species | null>(null);
  const [welcoming, setWelcoming] = useState<Species | null>(null);
  const price = friendPrice;

  /** An adopted creature as it is, or how one arrives. */
  const friend = (species: Species) =>
    species === game.creature.species
      ? game.creature
      : (game.resting[species] ?? { name: creatures[species].defaultName, look: {} });
  const naming = (species: Species) => ({
    name: friend(species).name,
    creature: creatures[species].displayName.toLowerCase(),
    pack: starterPackFor(species).title,
    price,
  });
  const switchTo = (species: Species) => onChange(switchCreature(game, species, Date.now()));

  function status(species: Species): ReactNode {
    if (species === game.creature.species) return <span className="good">{text.withYou}</span>;
    if (hasAdopted(game, species)) return <span className="soft">{text.adopted}</span>;
    return isShopLocked(game) ? <Locked /> : <Price price={price} />;
  }

  function action(species: Species): ReactNode {
    if (species === game.creature.species) return null;
    if (hasAdopted(game, species)) {
      return (
        <button className="gold-button" onClick={() => switchTo(species)}>
          {fill(text.switchTo, naming(species))}
        </button>
      );
    }
    if (isShopLocked(game)) return <p className="detail">{ui.placeholder.locked}</p>;
    return coinCount(game) >= price ? (
      <button className="gold-button" onClick={() => setConfirming(species)}>
        {fill(text.adoptFor, { price })}
      </button>
    ) : (
      <MoreToGo price={price} game={game} />
    );
  }

  return (
    <>
      <p className="detail">{fill(text.friendsIntro, { price })}</p>
      <ExpandingTiles
        ids={speciesIds}
        openId={openId}
        onOpen={setOpenId}
        tile={(species) => (
          <>
            <Creature
              species={species}
              face={hasAdopted(game, species) ? "happy" : "content"}
              look={friend(species).look}
            />
            <b>{friend(species).name}</b>
            <span className="soft">{creatures[species].displayName}</span>
            {status(species)}
          </>
        )}
        details={(species) => (
          <>
            <h2>{fill(text.theCreature, naming(species))}</h2>
            <p>{creatures[species].blurb}</p>
            <p className="detail">{sleepSummary(species)}</p>
            <p className="detail">{fill(text.bringsPack, naming(species))}</p>
            {action(species)}
          </>
        )}
      />
      {confirming && (
        <Confirm
          title={fill(text.confirmAdopt, naming(confirming))}
          details={fill(text.adoptDetails, naming(confirming))}
          confirm={fill(text.adoptFor, { price })}
          cancel={ui.settings.cancel}
          onConfirm={() => {
            const { defaultName } = creatures[confirming];
            const pack = starterPackFor(confirming);
            onBuy(adoptFriend(game, confirming, defaultName, pack, Date.now()));
            setWelcoming(confirming);
          }}
          onClose={() => setConfirming(null)}
        />
      )}
      {welcoming && (
        <Confirm
          title={fill(text.welcomeFriend, naming(welcoming))}
          details={fill(text.welcomeDetails, naming(welcoming))}
          confirm={fill(text.switchNow, naming(welcoming))}
          cancel={text.later}
          onConfirm={() => switchTo(welcoming)}
          onClose={() => setWelcoming(null)}
        />
      )}
    </>
  );
}

interface ExpandingTilesProps<Id extends string> {
  ids: readonly Id[];
  openId: Id | null;
  onOpen: (id: Id | null) => void;
  tile: (id: Id) => ReactNode;
  details: (id: Id) => ReactNode;
}

/** Tiles that each open into a card under their row. */
function ExpandingTiles<Id extends string>({
  ids,
  openId,
  onOpen,
  tile,
  details,
}: ExpandingTilesProps<Id>) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (openId) card.current?.scrollIntoView({ block: "nearest" });
  }, [openId]);
  return (
    <div className="tiles">
      {ids.flatMap((id) => {
        const isOpen = id === openId;
        return [
          <button
            key={id}
            className="card tile"
            aria-expanded={isOpen}
            onClick={() => onOpen(isOpen ? null : id)}
          >
            {tile(id)}
          </button>,
          isOpen && (
            <div key={`${id} details`} className="card tile-details" ref={card}>
              {details(id)}
            </div>
          ),
        ];
      })}
    </div>
  );
}

function Price({ price, fullPrice }: { price: number; fullPrice?: number }) {
  const label = fullPrice
    ? fill(ui.shop.salePrice, { price, full: fullPrice })
    : fill(ui.shop.coins, { coins: price });
  return (
    <span className="price" role="img" aria-label={label}>
      <CoinIcon />
      {fullPrice && <s>{fullPrice}</s>}
      {price}
    </span>
  );
}

function Locked() {
  return (
    <span className="soft locked">
      <Picture emoji="🔒" />
      {ui.placeholder.locked}
    </span>
  );
}

const RarityBadge = ({ rarity }: { rarity: Rarity }) => (
  <span className={`rarity rarity-${rarity}`}>{ui.shop[rarity]}</span>
);

const MoreToGo = ({ price, game }: { price: number; game: Game }) => (
  <p className="more-to-go">
    {fill(ui.shop.moreToGo, { price, short: price - coinCount(game) })}
  </p>
);

const comesWith = (species: Species) =>
  fill(ui.shop.comesWith, { name: creatures[species].defaultName });
