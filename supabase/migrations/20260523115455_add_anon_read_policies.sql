/*
  # Add anonymous read access for public content

  1. Changes
    - Add SELECT policy on `auctions` for anon role so public visitors can browse auctions
    - Add SELECT policy on `bids` for anon role so public visitors can see bid history
    - Add SELECT policy on `profiles` for anon role so bid author names are visible

  2. Security
    - Only SELECT (read) access is granted to anon users
    - Write operations remain restricted to authenticated users only
*/

CREATE POLICY "Anon users can view auctions"
  ON auctions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can view bids"
  ON bids FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can view profiles"
  ON profiles FOR SELECT
  TO anon
  USING (true);
