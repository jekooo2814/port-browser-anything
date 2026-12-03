"""A tiny pygame game that already runs in the browser with pygbag.

Desktop:  python main.py
Browser:  pip install pygbag  &&  python -m pygbag .   (then open http://localhost:8000)
Arrows move the square, collect the yellow coins.
"""
import asyncio
import random

import pygame

W, H = 640, 480


async def main():
    pygame.init()
    screen = pygame.display.set_mode((W, H))
    pygame.display.set_caption("pygame-hello")
    clock = pygame.time.Clock()
    font = pygame.font.Font(None, 36)

    player = pygame.Rect(W // 2, H // 2, 32, 32)
    coin = pygame.Rect(random.randrange(W - 16), random.randrange(H - 16), 16, 16)
    score = 0
    running = True

    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        keys = pygame.key.get_pressed()
        player.x += (keys[pygame.K_RIGHT] - keys[pygame.K_LEFT]) * 5
        player.y += (keys[pygame.K_DOWN] - keys[pygame.K_UP]) * 5
        player.clamp_ip(screen.get_rect())

        if player.colliderect(coin):
            score += 1
            coin.topleft = (random.randrange(W - 16), random.randrange(H - 16))

        screen.fill((20, 24, 38))
        pygame.draw.rect(screen, (250, 204, 21), coin)
        pygame.draw.rect(screen, (96, 165, 250), player)
        screen.blit(font.render(f"Score: {score}", True, (255, 255, 255)), (12, 10))
        pygame.display.flip()
        clock.tick(60)
        await asyncio.sleep(0)  # the one line that makes it work in the browser

    pygame.quit()


asyncio.run(main())
