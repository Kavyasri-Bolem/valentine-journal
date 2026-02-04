/*
  # Fix profile search for connections

  1. Changes
    - Add new RLS policy allowing authenticated users to search for other profiles by email
    - This enables the partner connection feature to work properly
    - Users can search for any profile by email to initiate connection requests
*/

CREATE POLICY "Users can search profiles for connections"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);